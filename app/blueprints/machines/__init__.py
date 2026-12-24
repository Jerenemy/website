"""/admin/machines: what of mine is running, and on which machine.

Each machine's report is a JSON file in MACHINES_DIR, made by deploy/machines/report.py and copied
here over SSH by deploy/machines/push.sh. Nothing is sent to the site itself, so there is no endpoint
to protect; the page only reads the files.
"""
import json
import time
from pathlib import Path

from flask import Blueprint, current_app, render_template

from ..admin.routes import _csrf_token, admin_required

bp = Blueprint("machines", __name__)

STALE_AFTER = 6 * 60  # seconds: reports come every two minutes, so three missed ones mean trouble
STATES = ("failed", "restarting", "running", "scheduled")  # the order in a machine's table


def _ago(seconds: float) -> str:
    seconds = max(0, int(seconds))
    for size, unit in ((86400, "d"), (3600, "h"), (60, "min")):
        if seconds >= size:
            return f"{seconds // size} {unit}"
    return "under 1 min"


def _size(mb) -> str:
    if mb is None:
        return ""
    return f"{mb / 1024:.1f} GB" if mb >= 1024 else f"{mb} MB"


def _meter(label: str, used: float, total: float, text: str) -> dict:
    return {"label": label, "percent": round(min(100, 100 * used / total)) if total else 0, "text": text}


def _machine(report: dict, reported_at: float, now: float) -> dict:
    health = report["health"]
    memory, disk, gpu = health["memory_mb"], health["disk_gb"], health.get("gpu")
    meters = [
        _meter("CPU load", health["load"][1], health["cores"], f"{health['load'][1]:.1f} of {health['cores']}"),
        _meter("Memory", *memory, f"{memory[0] / 1024:.1f} of {memory[1] / 1024:.0f} GB"),
        _meter("Disk", *disk, f"{disk[0]} of {disk[1]} GB"),
    ]
    if gpu:
        meters.append(_meter("GPU", gpu["busy"], 100, f"{gpu['busy']}%, {_size(gpu['memory_mb'][0])}"))

    jobs = []
    for job in report["jobs"]:
        state = job["state"] if job["state"] in STATES else "failed"
        jobs.append({**job, "state": state, "memory": _size(job.get("memory_mb")),
                     "uptime": _ago(now - job["since"]) if job.get("since") else ""})
    jobs.sort(key=lambda job: (STATES.index(job["state"]), job["project"] or "~", job["name"].lower()))

    age = now - reported_at
    alerts = []
    if age > STALE_AFTER:
        alerts.append(f"No report for {_ago(age)}. It may be off, offline or overloaded.")
    if report.get("keep_clear") and jobs:
        alerts.append(f"{len(jobs)} {'job' if len(jobs) == 1 else 'jobs'} here, on a machine you keep clear.")
    if memory[0] > 0.9 * memory[1]:
        alerts.append("Memory is almost full.")
    if disk[0] > 0.9 * disk[1]:
        alerts.append("The disk is almost full.")
    failed = sum(job["state"] == "failed" for job in jobs)
    if failed:
        alerts.append(f"{failed} failed.")
    return {"name": report["name"], "role": report.get("role", ""), "keep_clear": bool(report.get("keep_clear")),
            "jobs": jobs, "running": sum(job["state"] == "running" for job in jobs), "meters": meters, "alerts": alerts,
            "stale": age > STALE_AFTER, "age": _ago(age), "others": _size(report.get("others_mb") or None)}


def load_machines(now: float | None = None) -> list[dict]:
    now = time.time() if now is None else now
    machines = []
    for path in sorted(Path(current_app.config["MACHINES_DIR"]).glob("*.json")):
        try:
            # the file's own time, not the report's: a lab PC's clock can be off, the server's is the one compared with
            machines.append(_machine(json.loads(path.read_text(encoding="utf-8")), path.stat().st_mtime, now))
        except (OSError, ValueError, KeyError, TypeError, IndexError, AttributeError):
            current_app.logger.exception("Unreadable machine report %s", path.name)
            machines.append({"name": path.stem, "role": "", "keep_clear": False, "jobs": [], "running": 0, "meters": [],
                             "alerts": ["Its last report can't be read."], "stale": True, "age": "", "others": ""})
    return sorted(machines, key=lambda machine: (machine["keep_clear"], -machine["running"], machine["name"]))


@bp.get("/admin/machines")
@admin_required
def overview():
    return render_template("admin/machines.html", machines=load_machines(), csrf_token=_csrf_token())
