from __future__ import annotations

import json
from datetime import datetime, timezone
from pathlib import Path
from threading import Lock

DEFAULT_HOME_DESCRIPTION = (
    "Jeremy Zay is a software engineer and machine learning researcher. He founded Sonar, an iOS "
    "podcast app, and trains diffusion models that design molecules in Wesleyan's Thayer Lab."
)

_STORE_LOCK = Lock()


def _default_settings() -> dict:
    return {
        "home_description": DEFAULT_HOME_DESCRIPTION,
        "resume_filename": "resume.pdf",
        "theme_default": "",   # empty: the SITE_THEME setting (app/design.py)
        "theme_order": [],     # the switcher's order; themes left out follow (app/design.py)
        "theme_shelf": [],     # the few the switcher holds; empty: design.py's own few
    }


def _merge_defaults(data: dict) -> dict:
    merged = _default_settings()
    if not isinstance(data, dict):
        return merged

    home_description = data.get("home_description")
    if isinstance(home_description, str) and home_description.strip():
        merged["home_description"] = home_description

    resume_filename = data.get("resume_filename")
    if isinstance(resume_filename, str) and resume_filename.strip():
        merged["resume_filename"] = resume_filename

    theme_default = data.get("theme_default")
    if isinstance(theme_default, str):
        merged["theme_default"] = theme_default.strip()

    theme_order = data.get("theme_order")
    if isinstance(theme_order, list):
        merged["theme_order"] = [name for name in theme_order if isinstance(name, str)]

    theme_shelf = data.get("theme_shelf")
    if isinstance(theme_shelf, list):
        merged["theme_shelf"] = [name for name in theme_shelf if isinstance(name, str)]

    updated_at = data.get("updated_at")
    if isinstance(updated_at, str) and updated_at.strip():
        merged["updated_at"] = updated_at

    return merged


class SiteSettingsStore:
    def __init__(self, data_path: str) -> None:
        self._path = Path(data_path)
        self._path.parent.mkdir(parents=True, exist_ok=True)

    def get_settings(self) -> dict:
        data = self._read()
        return _merge_defaults(data)

    def update_settings(self, updates: dict) -> dict:
        with _STORE_LOCK:
            current = self.get_settings()

            if "home_description" in updates and updates["home_description"] is not None:
                current["home_description"] = str(updates["home_description"])
            if "resume_filename" in updates and updates["resume_filename"] is not None:
                current["resume_filename"] = str(updates["resume_filename"])
            if "theme_default" in updates and updates["theme_default"] is not None:
                current["theme_default"] = str(updates["theme_default"])
            if "theme_order" in updates and updates["theme_order"] is not None:
                current["theme_order"] = [str(name) for name in updates["theme_order"]]
            if "theme_shelf" in updates and updates["theme_shelf"] is not None:
                current["theme_shelf"] = [str(name) for name in updates["theme_shelf"]]

            current["updated_at"] = _timestamp()
            self._write(current)
            return current

    def _ensure_data_file(self) -> None:
        if not self._path.exists():
            self._write(_default_settings())

    def _read(self) -> dict:
        self._ensure_data_file()
        try:
            return json.loads(self._path.read_text(encoding="utf-8"))
        except json.JSONDecodeError:
            return _default_settings()

    def _write(self, data: dict) -> None:
        serialized = json.dumps(data, indent=2, ensure_ascii=True)
        temp_path = self._path.with_suffix(".tmp")
        temp_path.write_text(serialized, encoding="utf-8")
        temp_path.replace(self._path)


def _timestamp() -> str:
    return datetime.now(timezone.utc).isoformat()
