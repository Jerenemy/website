import os
from flask import Flask, render_template
from dotenv import load_dotenv
from .blueprints.public import bp as public_bp
from .blueprints.api import bp as api_bp
from .blueprints.admin import bp as admin_bp
from .blueprints.ear import bp as ear_bp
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
    from .wtt import bp as wtt_bp, init_db_command
    app.register_blueprint(wtt_bp)
    app.cli.add_command(init_db_command)
    
    from .clash_royale import bp as clash_bp, init_command, sync_command, verify_command
    app.register_blueprint(clash_bp)
    for command in (init_command, sync_command, verify_command):
        app.cli.add_command(command)

    # initialize extensions
    mail.init_app(app)

    @app.context_processor
    def margin_site_context():
        from .portfolio.presentation import presented_work, selected_work
        try:
            work = selected_work(presented_work())
        except Exception:
            # Navigation is optional when its store is unavailable; error pages
            # must still render independently of the original failing resource.
            app.logger.exception("Could not load work navigation")
            work = []
        return {"site_work": work}

    error_pages = {
        404: ("Page not found", "Not found.", "The page you're looking for isn't here. Return to the index to explore the work."),
        403: ("Access restricted", "Private page.", "You don't have access to this page. Return to the index to explore the public work."),
        413: ("Upload too large", "A smaller file.", "This upload is larger than the site can accept. Choose a smaller file and try again."),
        500: ("Something went wrong", "An interruption.", "The page couldn't be completed. Please try again in a moment."),
    }

    def render_error(error):
        code = error.code or 500
        label, title, message = error_pages[code]
        return render_template("error.html", error_code=code, error_label=label,
                               error_title=title, error_message=message), code

    for code in error_pages:
        app.register_error_handler(code, render_error)
    return app
