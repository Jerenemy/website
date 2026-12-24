import copy
import importlib.util
import json
import os
import subprocess
import sys
import tempfile
import time
import unittest
from pathlib import Path

from app import create_app

ROOT = Path(__file__).resolve().parents[1]
REPORT = {
    "name": "theo", "role": "Lab PC", "keep_clear": False, "time": 0, "others_mb": 2048,
    "health": {"cores": 16, "load": [1, 2, 3], "uptime": 5, "memory_mb": [8192, 32768], "swap_mb": [0, 0], "disk_gb": [100, 1000],
               "gpu": {"name": "RTX", "busy": 21, "memory_mb": [4096, 24576]}},
    "jobs": [{"name": "karchive-embed", "kind": "Service", "state": "running", "project": "KArchive", "about": "<b>embeds</b>",
              "since": time.time() - 7300, "memory_mb": 1400},
             {"name": "catchup", "kind": "Timer", "state": "scheduled", "project": "", "about": "", "since": None, "memory_mb": None}],
}


class MachinesPageTests(unittest.TestCase):
    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.folder = Path(folder.name)
        self.app = create_app()
        self.app.config.update(TESTING=True, SECRET_KEY="test", MACHINES_DIR=folder.name)
        self.client = self.app.test_client()
        with self.client.session_transaction() as session:
            session["admin_authenticated"] = True

    def write(self, age=0, **changes):
        report = {**copy.deepcopy(REPORT), **changes}
        path = self.folder / f"{report['name']}.json"
        path.write_text(json.dumps(report))
        os.utime(path, (time.time() - age,) * 2)

    def page(self):
        response = self.client.get("/admin/machines")
        self.assertEqual(response.status_code, 200)
        return response.get_data(as_text=True)

    def test_needs_the_admin_login(self):
        self.write()
        response = self.app.test_client().get("/admin/machines")
        self.assertEqual(response.status_code, 302)
        self.assertIn("/admin/login", response.headers["Location"])
        self.assertNotIn(b"karchive", response.data)

    def test_shows_each_job_and_escapes_it(self):
        self.write()
        page = self.page()
        for text in ("karchive-embed", "KArchive", "2 h", "1.4 GB", "8.0 of 32 GB", "21%, 4.0 GB", "1 running", "&lt;b&gt;embeds"):
            self.assertIn(text, page)
        self.assertNotIn("<b>embeds", page)
        self.assertNotIn("No report for", page)

    def test_a_silent_machine_is_called_out(self):
        self.write(age=3 * 3600)
        self.assertIn("No report for 3 h.", self.page())

    def test_a_machine_kept_clear_warns_only_when_something_runs(self):
        self.write(name="lobster", keep_clear=True, jobs=[])
        page = self.page()
        self.assertIn("None of your jobs are on this machine.", page)
        self.assertNotIn("keep clear", page)
        self.write(name="lobster", keep_clear=True)
        self.assertIn("2 jobs here, on a machine you keep clear.", self.page())

    def test_full_memory_and_failures_are_called_out(self):
        report = copy.deepcopy(REPORT)
        report["health"]["memory_mb"] = [31000, 32000]
        report["jobs"][0]["state"] = "failed"
        self.write(health=report["health"], jobs=report["jobs"])
        page = self.page()
        self.assertIn("Memory is almost full.", page)
        self.assertIn("1 failed.", page)

    def test_a_broken_report_does_not_hide_the_others(self):
        self.write()
        (self.folder / "server.json").write_text("{half")
        (self.folder / "other.json").write_text("[]")
        page = self.page()
        self.assertIn("karchive-embed", page)
        self.assertEqual(page.count("Its last report can&#39;t be read."), 2)

    def test_nothing_reported_yet(self):
        self.app.config["MACHINES_DIR"] = str(self.folder / "missing")
        self.assertIn("No machine has reported yet.", self.page())


@unittest.skipUnless(sys.platform == "linux", "the reporter reads /proc")
class ReporterTests(unittest.TestCase):
    def test_reports_this_machine_without_command_lines(self):
        secret = "hunter2-do-not-send"
        busy = subprocess.Popen([sys.executable, "-c", "while True: pass", "--token", secret])
        self.addCleanup(busy.wait)
        self.addCleanup(busy.kill)
        out = subprocess.run([sys.executable, str(ROOT / "deploy/machines/report.py"), "--name", "ci"], capture_output=True, text=True, check=True).stdout
        report = json.loads(out)
        self.assertEqual(report["name"], "ci")
        self.assertGreater(report["health"]["memory_mb"][1], 0)
        self.assertNotIn(secret, out)

        # asked directly: where the tests run inside a service, as on GitHub, the busy process counts as that service's
        spec = importlib.util.spec_from_file_location("machines_report", ROOT / "deploy/machines/report.py")
        reporter = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(reporter)
        reporter.PROCESSES = reporter.processes()
        for pid, info in reporter.PROCESSES.items():
            info["cpu"] = 100 if pid == busy.pid else 0
        found = [job for job in reporter.strays(set(), [], set()) if job["pids"] == [busy.pid]]
        self.assertEqual([job["kind"] for job in found], ["Process"])
        self.assertNotIn(secret, json.dumps(found))
        group = Path(f"/proc/{busy.pid}/cgroup").read_text().splitlines()[-1].split(":", 2)[2]
        self.assertFalse([job for job in reporter.strays(set(), [group], set()) if job["pids"] == [busy.pid]])


class UnitTests(unittest.TestCase):
    def states(self, users=(), **unit):
        spec = importlib.util.spec_from_file_location("machines_report", ROOT / "deploy/machines/report.py")
        reporter = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(reporter)
        record = {"Id": "sync.service", "ActiveState": "failed", "SubState": "failed", "User": reporter.ME, "UnitFileState": "static",
                  "FragmentPath": "/etc/systemd/system/sync.service", "MainPID": "0", **unit}
        shown = "\n".join(f"{key}={value}" for key, value in record.items())
        reporter.run = lambda *command, **_: shown if "show" in command else "sync.service loaded failed failed"
        return [job["state"] for job in reporter.units("system", users)]

    def test_a_failed_service_shows_unless_it_was_turned_off(self):
        self.assertEqual(self.states(), ["failed"])
        self.assertEqual(self.states(UnitFileState="enabled"), ["failed"])
        self.assertEqual(self.states(UnitFileState="disabled"), [])

    def test_services_of_another_account_show_only_when_named(self):
        self.assertEqual(self.states(User="mailer"), [])
        self.assertEqual(self.states(users=["mailer"], User="mailer"), ["failed"])


if __name__ == "__main__":
    unittest.main()
