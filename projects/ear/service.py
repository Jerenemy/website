import array
import functools
import importlib.util
import json
import os
import sys
import subprocess
import logging
import wave
import requests
from flask import Flask, Response, request, jsonify, send_from_directory, render_template, url_for as flask_url_for
from werkzeug.utils import safe_join, secure_filename

# --- CONFIGURATION ---
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
# Note: Matching your server folder name 'ear_data'
DATASET_ROOT = os.path.join(BASE_DIR, 'ear_data') 
sys.path.insert(0, BASE_DIR)   # the two beside this file, however it was started
import ear_heic
import ear_shares
UPLOAD_FOLDER = os.path.join(BASE_DIR, 'uploads')
# We look for the .pt file in the root first, or inside ear_data
CACHE_PATH = os.path.join(BASE_DIR, 'indexed_db.pt')
MODEL_PATH = os.path.join(BASE_DIR, 'pretrained_models', 'best_audio_visual_clip.pt')

# Set on the server, in projects/ear/.env (untracked): the model runs on Modal
# (modal/modal_app.py), so this process never imports torch and only renders the page, serves
# /data and forwards /query. The model loads here only when EAR_LOCAL_MODEL=1 asks for it, for
# local development: it takes ~1.2 GB, more than the 2 GB server can spare, so a missing or
# unreadable .env must not be enough to start it. With neither set, the page works and /query
# answers 503.
try:
    from dotenv import load_dotenv
    load_dotenv(os.path.join(BASE_DIR, '.env'))
except ImportError:
    pass
INFERENCE_URL = os.environ.get('EAR_INFERENCE_URL', '').rstrip('/')
INFERENCE_KEY = os.environ.get('EAR_KEY', '')
LOCAL_MODEL = os.environ.get('EAR_LOCAL_MODEL') == '1' and not INFERENCE_URL

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("EarService")

# The ML service natively loads the main website's template directory for Jinja inheritance
TEMPLATE_DIR = os.path.abspath(os.path.join(BASE_DIR, '..', '..', 'app', 'templates'))
STATIC_DIR = os.path.abspath(os.path.join(TEMPLATE_DIR, '..', 'static'))
# nginx serves /static/ on the server; locally this app does, from the same folder
app = Flask(__name__, template_folder=TEMPLATE_DIR, static_folder=STATIC_DIR)
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
# The site's deploy changes these templates and their scripts without restarting this process: an old
# page kept in memory would meet the new script and break.
app.config['TEMPLATES_AUTO_RELOAD'] = True
# Forwarding holds the whole upload in memory
app.config['MAX_CONTENT_LENGTH'] = 20 * 1024 * 1024
os.makedirs(UPLOAD_FOLDER, exist_ok=True)
SHARES = ear_shares.Shares(os.path.join(BASE_DIR, 'shares'))

# Intercept url_for requests so the standalone EAR app
# doesn't crash when rendering the main website's navigation bar
@app.context_processor
def override_url_for():
    def custom_url_for(endpoint, **values):
        if endpoint == 'public.index': return '/'
        if endpoint == 'public.blog': return '/blog'
        if endpoint == 'public.game': return '/game'
        if endpoint == 'public.zaychess': return '/zaychess'
        if endpoint == 'public.resume': return '/resume'
        if endpoint == 'public.contact': return '/contact'
        return flask_url_for(endpoint, **values)
    return dict(url_for=custom_url_for)

# The site's themes and versioned asset URLs (app/design.py), loaded by path: importing the `app`
# package would start the whole site in this process.
_spec = importlib.util.spec_from_file_location('site_design', os.path.join(TEMPLATE_DIR, '..', 'design.py'))
design = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(design)
SITE_SETTINGS = os.path.join(TEMPLATE_DIR, '..', 'data', 'site_settings.json')
app.config['SITE_THEME'] = os.environ.get('SITE_THEME', 'chalk')   # as app/config.py

def current_theme():
    """The look the visitor has on the rest of the site: their choice, else the site's own."""
    known = design.theme_names(STATIC_DIR)
    for name in (request.args.get('theme'), request.cookies.get(design.THEME_COOKIE)):
        if name in known:
            return name
    try:
        with open(SITE_SETTINGS, encoding='utf-8') as f:
            settings = json.load(f)
    except (OSError, ValueError):
        settings = None
    return design.site_theme(STATIC_DIR, settings if isinstance(settings, dict) else {})

# The site's page (app/templates/layout.html) reads what the main site's app/design.py gives
# every template: the frame's name and links, the year, the theme, the page's place among the
# works. EAR is not one of the works. Keep the links in step with _home_person() in
# app/blueprints/public/routes.py.
@app.context_processor
def site_frame():
    from datetime import date
    theme = current_theme()
    return dict(
        frame={
            'name': 'Jeremy Zay',
            'links': [
                {'id': 'resume', 'label': 'Résumé', 'href': '/resume'},
                {'id': 'writing', 'label': 'Writing', 'href': '/blog'},
                {'id': 'github', 'label': 'GitHub', 'href': 'https://github.com/Jerenemy'},
                {'id': 'linkedin', 'label': 'LinkedIn', 'href': 'https://www.linkedin.com/in/jeremy-zay/'},
                {'id': 'contact', 'label': 'Contact', 'href': '/contact'},
            ],
        },
        year=date.today().year,
        work_nav=None,
        asset_url=design.asset_url,
        site_theme=theme,
        site_theme_css=None if theme == design.DEFAULT_THEME else design.asset_url(f'site/themes/{theme}/theme.css'),
        site_theme_meta=design.theme_meta(STATIC_DIR, theme),
    )

if LOCAL_MODEL:
    import soundfile as sf
    import torch
    import torch.nn as nn
    import torch.nn.functional as F
    import torchvision as tvm
    import torchaudio
    from PIL import Image

    # CRITICAL: Limit threads to prevent VPS crash
    torch.set_num_threads(1)

    # Force CPU
    device = "cpu"

    # --- 1. MODEL ARCHITECTURE ---

    class AudioEncoder(nn.Module):
        def __init__(self, model, sample_rate, embed_dim):
            super().__init__()
            self.model = model
            self.sample_rate = sample_rate
            self.embed_dim = embed_dim

        def forward(self, wav, sr):
            if isinstance(sr, torch.Tensor):
                sr = sr.item()
            if sr != self.sample_rate: 
                wav = torchaudio.functional.resample(wav, sr, self.sample_rate)
            if wav.dim() == 1:
                wav = wav.unsqueeze(0) 
        
            with torch.no_grad():
                feats, _ = self.model.extract_features(wav)
                x = feats[-1].mean(dim=1) 
            return x

    class ProjectionHead(nn.Module):
        def __init__(self, in_dim, embed_dim):
            super().__init__()
            self.proj = nn.Linear(in_dim, embed_dim)

        def forward(self, x):
            return F.normalize(self.proj(x), dim=-1)

    class AudioVisualCLIP(nn.Module):
        def __init__(self, image_encoder, audio_encoder, img_dim=2048, audio_dim=768, embed_dim=512):
            super().__init__()
            self.image_encoder = image_encoder
            self.audio_encoder = audio_encoder
            self.image_proj = ProjectionHead(img_dim, embed_dim)
            self.audio_proj = ProjectionHead(audio_dim, embed_dim)
            self.logit_scale = nn.Parameter(torch.tensor((1 / 0.07)).log())

        def encode_image(self, images):
            with torch.no_grad():
                feats = self.image_encoder(images)
            return self.image_proj(feats)

        def encode_audio(self, audio, sr):
            audio_feats = self.audio_encoder(audio, sr)
            return self.audio_proj(audio_feats)


    # --- 2. INITIALIZATION ---

    logger.info("Initializing model architecture...")

    # Load ResNet
    resnet_weights = tvm.models.ResNet50_Weights.IMAGENET1K_V2
    resnet = tvm.models.resnet50(weights=resnet_weights).eval()
    image_encoder = torch.nn.Sequential(*(list(resnet.children())[:-1]), torch.nn.Flatten(1))
    img_transforms = resnet_weights.transforms()

    # Load Wav2Vec2
    bundle = torchaudio.pipelines.WAV2VEC2_BASE
    w2v = bundle.get_model().eval()
    with torch.no_grad():
        dummy = torch.zeros(1, bundle.sample_rate)
        feats, _ = w2v.extract_features(dummy)
        d_a = feats[-1].shape[-1]
    audio_encoder = AudioEncoder(w2v, bundle.sample_rate, d_a)

    # Assemble Model
    model = AudioVisualCLIP(image_encoder, audio_encoder, audio_dim=d_a, embed_dim=512)
    model.to(device)

    # Load Weights
    if os.path.exists(MODEL_PATH):
        logger.info(f"Loading weights from {MODEL_PATH}")
        state_dict = torch.load(MODEL_PATH, map_location=device)
        model.load_state_dict(state_dict)
        model.eval()
    else:
        logger.error(f"Model file not found at {MODEL_PATH}")
        # We don't exit, so the service stays up, but it won't work well.
    
    # --- 3. DATASET INDEXING (STRICT LOAD) ---

    DB_METADATA = []
    DB_TENSOR = None
    MAX_AUDIO_SEC = 10

    def load_index():
        global DB_METADATA, DB_TENSOR
    
        if os.path.exists(CACHE_PATH):
            logger.info(f"Loading cached database from {CACHE_PATH}")
            try:
                # Force map_location to CPU to avoid CUDA errors
                cache_data = torch.load(CACHE_PATH, map_location="cpu")
                DB_METADATA = cache_data['metadata']
                DB_TENSOR = cache_data['tensor']
            
                # Ensure tensor is on correct device (CPU)
                if hasattr(DB_TENSOR, 'to'):
                    DB_TENSOR = DB_TENSOR.to(device)
                
                logger.info(f"Success! Loaded {len(DB_METADATA)} items.")
            except Exception as e:
                logger.error(f"Failed to load cache: {e}")
                DB_METADATA = []
                DB_TENSOR = None
        else:
            logger.warning(f"No cache file found at {CACHE_PATH}. Please upload 'indexed_db.pt'.")

    # Load immediately on startup
    load_index()


# --- 5. ROUTES ---

@app.errorhandler(413)
def upload_too_large(_error):
    return jsonify({'error': 'That file is too large. The limit is 20 MB.'}), 413

@app.route('/')
def index():
    # Pass 'debug' status to the template
    return render_template('works/ear/index.html', debug=app.debug)

@app.route('/ce-loss')
@app.route('/ear/ce-loss')
def ce_loss():
    # Pass 'debug' status to the template
    return render_template('works/ear/ce_loss.html', debug=app.debug)


@app.route('/data/<path:filename>')
@app.route('/ear/data/<path:filename>')
def serve_data(filename):
    # Serve files from the ear_data folder
    return send_from_directory(DATASET_ROOT, filename)

@functools.lru_cache(maxsize=4096)
def loudness(path, bars=48):
    """A recording's loudness from its start to its end, 0 to 100, and its length: what a sound looks like on the page."""
    with wave.open(path) as w:
        if w.getsampwidth() != 2:
            raise ValueError('not 16 bit')
        seconds, x = w.getnframes() / w.getframerate(), array.array('h', w.readframes(w.getnframes()))
    if sys.byteorder == 'big':
        x.byteswap()
    size = max(1, len(x) // bars)
    levels = [(sum(v * v for v in x[i * size:(i + 1) * size:4]) * 4 / size) ** 0.5 for i in range(bars)]
    most = max(levels) or 1
    return {'levels': [round(100 * (v / most) ** 0.8) for v in levels], 'seconds': round(seconds, 1)}

@app.route('/wave/<path:filename>')
@app.route('/ear/wave/<path:filename>')
def serve_wave(filename):
    path = safe_join(DATASET_ROOT, 'audio', filename)
    try:
        if path is None:
            raise ValueError('outside the folder')
        answer = jsonify(loudness(path))
    except (OSError, EOFError, ValueError, wave.Error):
        return jsonify({'error': 'No such sound'}), 404
    answer.headers['Cache-Control'] = 'public, max-age=604800'
    return answer

@app.route('/picture', methods=['POST'])
@app.route('/ear/picture', methods=['POST'])
def picture():
    """A HEIC photograph as JPEG, for a browser that cannot open it. Nothing is kept."""
    if 'file' not in request.files: return jsonify({'error': 'No file'}), 400
    try:
        jpeg = ear_heic.to_jpeg(request.files['file'].read())
    except (ear_heic.Unreadable, MemoryError) as e:
        logger.warning("HEIC not read: %s", e)
        return jsonify({'error': 'EAR could not open that photo.'}), 400
    return Response(jpeg, content_type='image/jpeg', headers={'Cache-Control': 'no-store'})

@app.route('/share', methods=['POST'])
@app.route('/ear/share', methods=['POST'])
def share():
    if 'file' not in request.files or 'card' not in request.files: return jsonify({'error': 'No file'}), 400
    try:
        made = SHARES.add(request.files['file'].read(), request.files['card'].read(), request.form.get('result', ''),
                          request.headers.get('X-Real-IP') or request.remote_addr)
    except ear_shares.Refused as e:
        return jsonify({'error': str(e)}), e.status
    return jsonify(made)

@app.route('/s/<name>')
@app.route('/ear/s/<name>')
def shared(name):
    found = SHARES.get(name)
    if not found:
        return render_template('works/ear/index.html', debug=app.debug, gone=True), 404
    where = f"{'http' if request.host.startswith(('localhost', '127.')) else 'https'}://{request.host}/ear/s/{name}"
    page = Response(render_template('works/ear/index.html', debug=app.debug, shared_at=where,
                                    shared={k: found[k] for k in ('query_type', 'cross', 'same', 'pick')}))
    page.headers['X-Robots-Tag'] = 'noindex'
    return page

@app.route('/s/<name>/<any("media", "card.jpg"):file>')
@app.route('/ear/s/<name>/<any("media", "card.jpg"):file>')
def shared_file(name, file):
    found = SHARES.get(name)
    if not found: return jsonify({'error': 'No such link'}), 404
    kind = 'audio/mpeg' if file == 'media' and found['query_type'] == 'audio' else 'image/jpeg'
    answer = send_from_directory(SHARES.folder / name, file, mimetype=kind)
    answer.headers.update({'X-Content-Type-Options': 'nosniff', 'X-Robots-Tag': 'noindex', 'Cache-Control': 'private, max-age=3600'})
    return answer

@app.route('/s/<name>/delete', methods=['POST'])
@app.route('/ear/s/<name>/delete', methods=['POST'])
def unshare(name):
    gone = SHARES.delete(name, request.form.get('key', ''))
    return jsonify({'deleted': gone}), 200 if gone else 404

@app.route('/query', methods=['POST'])
@app.route('/ear/query', methods=['POST'])
def query_endpoint():
    if 'file' not in request.files: return jsonify({'error': 'No file'}), 400
    file = request.files['file']
    if file.filename == '': return jsonify({'error': 'No file'}), 400

    if INFERENCE_URL:
        return forward_query(file)
    if not LOCAL_MODEL:
        return jsonify({'error': 'Search is offline right now.'}), 503

    # Check if DB is loaded
    if DB_TENSOR is None or len(DB_METADATA) == 0:
         return jsonify({'error': 'System warming up or index missing.'}), 503

    filename = secure_filename(file.filename)
    filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
    file.save(filepath)

    try:
        query_emb = None
        query_type = ""
        
        # 1. Embed the Query
        if filename.lower().endswith(('.jpg', '.jpeg', '.png')):
            query_type = "image"
            img = Image.open(filepath).convert("RGB")
            tensor = img_transforms(img).unsqueeze(0).to(device)
            query_emb = model.encode_image(tensor)
            
        elif filename.lower().endswith(('.wav', '.mp3', '.webm', '.mp4', '.m4a', '.ogg')):
            query_type = "audio"
            
            # 1. CONVERT: Use system FFmpeg to normalize to 16kHz Mono WAV
            # This fixes "Format not recognised" (especially for webm)
            temp_wav = filepath + ".converted.wav"
            try:
                subprocess.run([
                    "ffmpeg", 
                    "-i", filepath,       # Input file
                    "-ar", "16000",       # Resample to 16000 Hz
                    "-ac", "1",           # Downmix to Mono
                    "-y",                 # Overwrite output
                    temp_wav
                ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            except subprocess.CalledProcessError:
                return jsonify({'error': 'Audio conversion failed (FFmpeg error)'}), 400

            # 2. LOAD: Read the clean WAV file
            # We use soundfile instead of torchaudio to be safe
            data, sr = sf.read(temp_wav, dtype='float32')
            wav = torch.from_numpy(data).float()
            
            # Cleanup the temp file now that we have the data in memory
            if os.path.exists(temp_wav):
                os.remove(temp_wav)

            # 3. FORMAT: Ensure shape is (Channels, Time)
            if wav.ndim == 1:
                wav = wav.unsqueeze(0)
            else:
                wav = wav.t()

            # 4. PREPARE: Trim and move to device
            max_frames = int(sr * MAX_AUDIO_SEC)
            if wav.shape[1] > max_frames: 
                wav = wav[:, :max_frames]
            
            wav = wav.to(device)
            query_emb = model.encode_audio(wav, sr)
        else:
            return jsonify({'error': 'Unsupported file type'}), 400

        # 2. Similarity Search
        similarities = (query_emb @ DB_TENSOR.T).squeeze(0)
        
        # 3. Rank each modality on its own: an audio query scores far higher against other
        # audio than against any image, so one ranking over the whole index never reached them
        def top_results(kind, k=5):
            rows = [i for i, m in enumerate(DB_METADATA) if m['type'] == kind]
            scores, picks = torch.topk(similarities[rows], min(k, len(rows)))
            results = []
            for score, pick in zip(scores, picks):
                item = DB_METADATA[rows[pick.item()]]
                
                # Helper to fix URLs for the frontend
                clean_url = item['url']
                if not clean_url.startswith('/ear/data'):
                    # Strip old prefix if any and prepend correct one
                    if '/data/' in clean_url:
                        rel = clean_url.split('/data/')[-1]
                        clean_url = f"/ear/data/{rel}"
                
                results.append({
                    "type": item['type'],
                    "url": clean_url,
                    "label": item['label'],
                    "score": round(score.item(), 3)
                })
            return results

        other_type = "audio" if query_type == "image" else "image"
        same_modality_results = top_results(query_type)
        cross_modality_results = top_results(other_type)

        return jsonify({
            "query_type": query_type,
            "same_modality": same_modality_results,
            "cross_modality": cross_modality_results
        })

    except Exception as e:
        logger.exception("Query failed")
        return jsonify({'error': str(e)}), 500
    finally:
        if os.path.exists(filepath):
            os.remove(filepath)

def forward_query(file):
    """Sends the upload to the Modal service and returns its answer as it is."""
    try:
        r = requests.post(
            f"{INFERENCE_URL}/query",
            files={'file': (secure_filename(file.filename), file.stream, file.mimetype)},
            headers={'X-Ear-Key': INFERENCE_KEY},
            timeout=110,
        )
    except requests.RequestException:
        logger.exception("Inference service unreachable")
        return jsonify({'error': 'The model is waking up. Try again in a moment.'}), 503
    return Response(r.content, status=r.status_code, content_type=r.headers.get('Content-Type', 'application/json'))

if __name__ == '__main__':
    # Local testing
    import argparse
    
    parser = argparse.ArgumentParser()
    parser.add_argument("--debug", action="store_true", help="Run in debug mode")
    args = parser.parse_args()

    # Defaults to False. Only becomes True if you run with --debug
    print(f"Starting EAR Service on port 5001 (Debug={args.debug})...")
    app.run(debug=args.debug, port=5001)