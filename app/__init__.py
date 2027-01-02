import os
from flask import Flask
from dotenv import load_dotenv
from . import design
from .assets import bp as assets_bp
from .blueprints.public import bp as public_bp
from .blueprints.api import bp as api_bp
from .blueprints.api.leaderboard import remove_command as remove_score_command
from .blueprints.admin import bp as admin_bp
from .blueprints.ear import bp as ear_bp
from .blueprints.missed_my_stop import bp as missed_my_stop_bp
from .blueprints.wtt import bp as wtt_bp, init_db_command as init_wtt_command
from .blueprints.jobbot import bp as jobbot_bp
from .blueprints.sonar_share import bp as sonar_share_bp
from .blueprints.clash_royale import bp as clash_bp, init_command, sync_command, verify_command, backfill_command, set_wins_command
from .blueprints.scic import bp as scic_bp
from .blueprints.outreach import bp as outreach_bp
from .blueprints.blink import bp as blink_bp
from .blueprints.skylight import bp as skylight_bp
from .blueprints.feint import bp as feint_bp
from .blueprints.thefates import bp as thefates_bp
from .blueprints.blau import bp as blau_bp
from .blueprints.dew import bp as dew_bp
from .blueprints.dont_fret import bp as dont_fret_bp
from .blueprints.machines import bp as machines_bp
from .seo import bp as seo_bp
from .portfolio import copy_command as portfolio_copy_command
from .extensions import mail
from .config import Config


def create_app():
    # Load .env explicitly relative to the project root so it works even if cwd differs.
    project_root = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
    load_dotenv(os.path.join(project_root, ".env"))
    app = Flask(__name__)
    app.config.from_object(Config)

    # Log mail config visibility (excluding password) to help diagnose missing env vars.
    mail_keys = ["MAIL_SERVER", "MAIL_PORT", "MAIL_USE_TLS", "MAIL_USERNAME", "MAIL_DEFAULT_SENDER"]
    try:
        app.logger.info(
            "Mail config snapshot (password omitted)",
            extra={k: app.config.get(k) for k in mail_keys},
        )
    except Exception:
        app.logger.exception("Failed to log mail config snapshot")

    # register blueprints
    app.register_blueprint(public_bp)
    app.register_blueprint(api_bp, url_prefix="/api")
    app.register_blueprint(admin_bp, url_prefix="/admin")
    app.register_blueprint(ear_bp, url_prefix="/ear")
    app.register_blueprint(wtt_bp)          # /wtt and /admin/wtt
    app.register_blueprint(jobbot_bp)       # /admin/jobs: redirects to Sisyphus, and texts from companies
    app.register_blueprint(scic_bp)         # /scic: the hub for my SCIC work
    app.register_blueprint(clash_bp)        # /scic/clash (and the old /will-sucks)
    app.register_blueprint(outreach_bp)     # /admin/outreach: CEO outreach dashboards (private)
    app.register_blueprint(sonar_share_bp)  # /sonar/{r,e,p,u}/... share pages + apple-app-site-association
    app.register_blueprint(blink_bp)        # /blink: Blink's page, support and privacy policy
    app.register_blueprint(skylight_bp)     # /skylight: Skylight's page, support and privacy policy
    app.register_blueprint(feint_bp)        # /feint: Feint's page, support and privacy policy (/feint/ itself is the game server's)
    app.register_blueprint(thefates_bp)     # /thefates: The Fates' page
    app.register_blueprint(blau_bp)         # /blau: Blau, the folding window stars
    app.register_blueprint(missed_my_stop_bp) # /geography: Missed My Stop, the transit game
    app.register_blueprint(dew_bp)          # /dew: Dew's page, the plant watering app
    app.register_blueprint(dont_fret_bp)    # /dont-fret/listening-test and its results in /admin
    app.register_blueprint(machines_bp)     # /admin/machines: what is running on which of my machines
    app.register_blueprint(assets_bp)       # /assets/: the files of /static/, kept for a year (app/assets.py)
    app.register_blueprint(seo_bp)          # /sitemap.xml, /robots.txt, and every public page's search tags
    for command in (init_wtt_command, init_command, sync_command, verify_command, backfill_command, set_wins_command, portfolio_copy_command, remove_score_command):
        app.cli.add_command(command)

    # the site's look: theme, frame and place in the loop for every template (app/design.py)
    design.init_app(app)

    # initialize extensions
    mail.init_app(app)
    return app
