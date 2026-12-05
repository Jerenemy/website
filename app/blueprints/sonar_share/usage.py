"""Turns the Sonar app's usage report (from sonar.show's /internal/usage) into what
admin/sonar_stats.html draws: two small line charts as SVG coordinates, and ranked tables.

The report's shape is documented in the sonar repo, supabase/migrations/20261205_app_usage.sql.
"""

from datetime import date

# The plot's coordinate box. The SVG scales to the column's width; text stays in HTML.
WIDTH = 640
HEIGHT = 160
PAD_TOP = 8
PAD_BOTTOM = 4

# Readable names for the counted events; anything new falls back to its raw name.
SCREEN_NAMES = {
    "home": "Home", "discover": "Discover", "see_all": "See all (Home sections)", "search": "Search",
    "library": "Library", "profile": "Your profile", "user_profile": "Someone's profile",
    "episode": "Episode page", "show": "Show page", "now_playing": "Now Playing", "transcript": "Transcript",
    "up_next": "Up Next", "downloads": "Downloads", "lists": "Lists", "list": "A list", "diary": "Diary",
    "recap": "Recap", "badges": "Badges", "give_badges": "Give badges", "ask_sonar": "Ask Sonar",
    "activity": "Activity", "new_episodes": "New episodes", "settings": "Settings",
    "notification_settings": "Notification settings", "feedback": "Feedback", "edit_profile": "Edit profile",
    "onboarding": "Onboarding", "import": "Import shows", "private_feeds": "Private feeds", "auth": "Sign in",
    "review": "Review page", "review_composer": "Review composer", "saved_episodes": "Saved episodes",
    "listening_history": "Listening history", "continue_listening": "Continue listening", "to_rate": "To rate",
    "creator_claim": "Creator claim", "filtered_logs": "Filtered logs", "user_list": "Followers / following",
    "profile_activity": "Profile activity", "paywall": "Sonar Plus paywall",
}
ACTION_NAMES = {
    "rate": "Rated an episode", "review": "Wrote a review", "like": "Liked an episode",
    "log_listen": "Logged a listen", "listen_later": "Saved for later", "like_review": "Liked a review",
    "follow": "Followed someone", "follow_show": "Followed a show", "share": "Shared a card",
    "play_start": "Started playing",
}


def build(payload):
    """{"state": "ok" | "not_configured" | "unavailable", ...the view's data when ok}."""
    if not isinstance(payload, dict) or payload.get("status") not in ("ok", "not_configured"):
        return {"state": "unavailable"}
    if payload["status"] == "not_configured":
        return {"state": "not_configured"}
    report = payload.get("report")
    try:
        return {"state": "ok", **_view(report)}
    except (TypeError, KeyError, ValueError, AttributeError, ArithmeticError):
        return {"state": "unavailable"}


def _view(report):
    actives_7d = int(report.get("actives_7d") or 0)
    daily = [{"label": _short_day(row["day"]), "value": int(row["installs"])} for row in report["daily"]]
    weekly = []
    for row in report["weekly"]:
        actives, raters = int(row["actives"]), int(row["raters"])
        weekly.append({
            "label": "Week of " + _short_day(row["week"]),
            "value": round(100 * raters / actives, 1) if actives else None,
            "detail": f"{raters} of {actives}",
        })
    events = report["events"]
    return {
        "days": int(report["days"]),
        "since": report["since"],
        "actives_7d": actives_7d,
        "daily": _line(daily, unit=""),
        "weekly": _line(weekly, unit="%", ceiling=100),
        "screens": _ranked(events, "screen.", SCREEN_NAMES, actives_7d),
        "actions": _ranked(events, "action.", ACTION_NAMES, actives_7d),
        "rated_share": weekly[-1]["value"] if weekly else None,
    }


def _ranked(events, prefix, names, actives_7d):
    rows = []
    for event in events:
        name = event["event"]
        if not name.startswith(prefix):
            continue
        key = name[len(prefix):]
        installs_7d = int(event.get("installs_7d") or 0)
        rows.append({
            "name": names.get(key, key),
            "total": int(event["total"]),
            "installs": int(event["installs"]),
            "installs_7d": installs_7d,
            "share": min(100.0, round(100 * installs_7d / actives_7d, 1)) if actives_7d else 0.0,
        })
    rows.sort(key=lambda row: (-row["share"], -row["total"], row["name"]))
    return rows


def _line(points, unit, ceiling=None):
    """SVG coordinates for a one-series line. Points with no value break the line."""
    values = [point["value"] for point in points if point["value"] is not None]
    top = _nice_max(max(values) if values else 0)
    if ceiling is not None:
        top = min(top, ceiling) if values and max(values) <= ceiling else top
    count = len(points)
    plot = HEIGHT - PAD_TOP - PAD_BOTTOM
    marks, segments, current = [], [], []
    for index, point in enumerate(points):
        x = round(WIDTH * (index / (count - 1) if count > 1 else 0.5), 1)
        if point["value"] is None:
            if current:
                segments.append(current)
            current = []
            continue
        y = round(PAD_TOP + plot * (1 - (point["value"] / top if top else 0)), 1)
        current.append((x, y))
        value = f"{point['value']:g}{unit}"
        marks.append({"x": x, "y": y, "label": point["label"], "value": value, "detail": point.get("detail")})
    if current:
        segments.append(current)
    paths = ["M" + " L".join(f"{x},{y}" for x, y in segment) for segment in segments]
    return {
        "width": WIDTH,
        "height": HEIGHT,
        "paths": paths,
        "marks": marks,
        "top": f"{top:g}{unit}",
        "mid_y": round(PAD_TOP + plot / 2, 1),
        "top_y": PAD_TOP,
        "base_y": HEIGHT - PAD_BOTTOM,
        "first": points[0]["label"] if points else "",
        "last": points[-1]["label"] if points else "",
        "latest": marks[-1] if marks else None,
        "rows": [{"label": point["label"], "value": "–" if point["value"] is None else f"{point['value']:g}{unit}",
                  "detail": point.get("detail")} for point in points],
    }


def _nice_max(value):
    """A round axis top at or above value: 1, 2, 5, 10, 20, 50…"""
    if value <= 0:
        return 1
    step = 1
    while True:
        for factor in (1, 2, 5):
            if value <= step * factor:
                return step * factor
        step *= 10


def _short_day(iso):
    day = date.fromisoformat(iso)
    return f"{day.strftime('%b')} {day.day}"
