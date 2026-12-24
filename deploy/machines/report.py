#!/usr/bin/env python3
"""Print what of mine is running on this machine, as one JSON object for /admin/machines.

Reads systemd (my user units and the ones in /etc that run as me), supervisor, PM2, Docker, cron and
Claude sessions, then adds any other process of mine that is using real CPU, memory or GPU. Only
names are reported: a command line can hold a secret, so none is ever sent. Python 3.8, no packages.

    python3 report.py --name theo --role "Lab PC" [--keep-clear] [--service-user account]
"""
import argparse
import getpass
import json
import os
import re
import shutil
import subprocess
import time

ME = getpass.getuser()
HEAVY_CPU, HEAVY_MB = 25, 700  # a stray process below both isn't worth a row
PAGE = os.sysconf("SC_PAGE_SIZE")
# desktop furniture: it's there because somebody logged in, not because a job runs
DESKTOP = re.compile(r"^(gnome|gsd|gvfs|gjs|Xorg|firefox|Web Content|Isolated|chrome|code|cursor|slack|spotify|nautilus)", re.I)
PROJECTS = (("karchive", "KArchive"), ("getmeajob", "Job bot"), ("actions.runner.Jerenemy-cue", "Cue"), ("cue", "Cue"),
            ("sonar", "Sonar"), ("spencer", "Job bot"), ("sisyphus", "Sisyphus"), ("feint", "Feint"), ("mycelium", "Mycelium"),
            ("agentwatch", "Agentwatch"), ("clash", "Website"), ("personal_website", "Website"), ("web/website", "Website"),
            ("ear_service", "Website"), ("attack_target", "Website"), ("tran_website", "Tran's site"), ("zaychess", "Zaychess"),
            ("projects/jobs", "Job bot"))


def run(*command, timeout=12):
    try:
        done = subprocess.run(command, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, stdin=subprocess.DEVNULL, timeout=timeout)
        return done.stdout.decode("utf-8", "replace")
    except (OSError, subprocess.TimeoutExpired):
        return ""


def read(path):
    try:
        with open(path, encoding="utf-8", errors="replace") as handle:
            return handle.read()
    except OSError:
        return ""


def project(*clues):
    text = " ".join(clue for clue in clues if clue).lower()
    return next((name for key, name in PROJECTS if key.lower() in text), "")


def job(name, kind, state, *clues, about="", since=None, memory=None, pids=()):
    return {"name": name, "kind": kind, "state": state, "project": project(name, about, *clues), "about": about[:160],
            "since": since, "memory_mb": memory, "pids": sorted(pids)}


def number(text):
    return int(text) if text and text.isdigit() and int(text) < 2 ** 60 else None


def units(scope, users=()):
    """My systemd services and timers: those I wrote, not the ones the system ships. users: accounts of mine besides this one."""
    base = ["systemctl"] + (["--user"] if scope == "user" else [])
    names = {line.split()[0] for command in (["list-units", "--all"], ["list-unit-files"])
             for line in run(*base, *command, "--type=service,timer", "--no-legend", "--no-pager", "--plain").splitlines() if line.split()}
    names = sorted(name for name in names if "@." not in name)
    if not names:
        return []
    keys = "Id,Description,ActiveState,SubState,Result,FragmentPath,User,MainPID,MemoryCurrent,ActiveEnterTimestampMonotonic,UnitFileState,ControlGroup,Transient,NextElapseUSecRealtime"
    boot = time.time() - time.monotonic()
    homes = (os.path.expanduser("~/.config/systemd/user/"), "/run/user/") if scope == "user" else ("/etc/systemd/system/",)
    records = {}
    for block in run(*base, "show", "-p", keys, *names).split("\n\n"):
        record = dict(line.split("=", 1) for line in block.splitlines() if "=" in line)
        if record.get("FragmentPath", "").startswith(homes) and not record["Id"].startswith("snap"):
            records[record["Id"]] = record
    found = []
    for name, record in records.items():
        if not name.endswith(".service") or name.startswith("pm2-") or (scope == "system" and record.get("User") not in (ME, *users)):
            continue
        timer = records.get(name[:-8] + ".timer", {})
        waiting = timer.get("ActiveState") == "active"
        active, sub = record.get("ActiveState"), record.get("SubState")
        if sub == "auto-restart":
            state = "restarting"   # stopped now, but systemd will start it again by itself
        elif active in ("active", "activating", "reloading"):
            state = "running"
        elif active == "failed" and (waiting or record.get("UnitFileState") != "disabled"):
            state = "failed"   # one I turned off on purpose isn't news
        elif waiting:
            state = "scheduled"
        else:
            continue
        started = number(record.get("ActiveEnterTimestampMonotonic"))
        memory = number(record.get("MemoryCurrent"))
        if memory is None and (record.get("MainPID") or "0") != "0":  # no memory accounting here: add its processes up
            memory = memory_of(family(int(record["MainPID"]))) * 2 ** 20
        item = job(name[:-8], "Timer" if waiting else "Service", state, about=record.get("Description", ""),
                   since=boot + started / 1e6 if started and state == "running" else None,
                   memory=memory // 2 ** 20 if memory and state == "running" else None)
        item["cgroup"] = record.get("ControlGroup") or ""
        found.append(item)
    return found


def supervisor():
    if not shutil.which("supervisorctl"):
        return []
    found = []
    for line in run("sudo", "-n", "supervisorctl", "status").splitlines():
        parts = line.split(None, 2)
        if len(parts) < 2 or not parts[1].isupper():
            continue
        pid = re.search(r"pid (\d+)", line)
        pids = family(int(pid.group(1))) if pid else set()
        state = {"RUNNING": "running", "STARTING": "running", "STOPPED": None}.get(parts[1], "failed")
        if state:
            found.append(job(parts[0], "Supervisor", state, since=PROCESSES[int(pid.group(1))]["since"] if pids else None,
                             memory=memory_of(pids) if pids else None, pids=pids))
    return found


def pm2():
    text = run("pm2", "jlist") if shutil.which("pm2") else ""
    try:
        apps = json.loads(text[text.index("["):])
    except ValueError:
        return []
    return [job(app["name"], "PM2", "running" if app["pm2_env"].get("status") == "online" else "failed",
                since=app["pm2_env"].get("pm_uptime", 0) / 1000 or None,
                memory=app.get("monit", {}).get("memory", 0) // 2 ** 20, pids=[app["pid"]] if app.get("pid") else []) for app in apps]


def docker():
    found = []
    for line in (run("docker", "ps", "--format", "{{.Names}}|{{.Image}}|{{.Status}}") if shutil.which("docker") else "").splitlines():
        name, image, status = line.split("|", 2)
        found.append(job(name, "Container", "failed" if "unhealthy" in status else "running", image, about="%s, %s" % (image, status.lower())))
    return found


def cron():
    found = []
    for line in run("crontab", "-l").splitlines():
        line = line.strip()
        if not line or line.startswith("#") or re.match(r"^\w+\s*=", line):
            continue
        fields = line.split(None, 1 if line.startswith("@") else 5)
        script = next((os.path.basename(word) for word in fields[-1].split() if re.search(r"\.(sh|py)$", word)), "cron job")
        found.append(job(script, "Cron", "scheduled", fields[-1], about="cron: " + " ".join(fields[:-1])))
    return found


def processes():
    ticks, boot = os.sysconf("SC_CLK_TCK"), time.time() - float(read("/proc/uptime").split()[0])
    table, uid = {}, os.getuid()
    for pid in filter(str.isdigit, os.listdir("/proc")):
        text = read("/proc/%s/stat" % pid)
        try:
            owner = os.stat("/proc/" + pid).st_uid
            fields = text[text.rindex(")") + 2:].split()
        except (OSError, ValueError):
            continue
        table[int(pid)] = {"name": text[text.index("(") + 1:text.rindex(")")], "parent": int(fields[1]), "mine": owner == uid, "owner": owner,
                           "ticks": int(fields[11]) + int(fields[12]), "since": boot + int(fields[19]) / ticks,
                           "mb": int(fields[21]) * PAGE // 2 ** 20}
    return table


def family(pid):
    """A process and everything it started."""
    children, seen, queue = {}, set(), [pid]
    for child, info in PROCESSES.items():
        children.setdefault(info["parent"], []).append(child)
    while queue:
        current = queue.pop()
        if current in PROCESSES and current not in seen:
            seen.add(current)
            queue += children.get(current, [])
    return seen


def memory_of(pids):
    return sum(PROCESSES[pid]["mb"] for pid in pids if pid in PROCESSES)


def words(pid):
    return [word for word in read("/proc/%d/cmdline" % pid).split("\0") if word]


def folder(pid):
    try:
        return os.readlink("/proc/%d/cwd" % pid)
    except OSError:
        return ""


def claude_sessions():
    found = []
    for pid, info in PROCESSES.items():
        command = words(pid) if info["mine"] else []
        if not command or not (os.path.basename(command[0]) == "claude" or "/ccd-cli/" in command[0]):
            continue
        title = command[command.index("--remote-control") + 1] if "--remote-control" in command[:-1] else ""
        where = folder(pid).replace(os.path.expanduser("~"), "~")
        found.append(job("Claude: " + (title or os.path.basename(where)), "Claude session", "running", where, about=where,
                         since=info["since"], memory=info["mb"], pids=[pid]))
    return found


def strays(known, cgroups, gpu):
    """Processes of mine that no service, container or session above accounts for, if they're heavy."""
    found = []
    for pid, info in PROCESSES.items():
        if not info["mine"] or pid in known or pid == os.getpid():
            continue
        heavy = info["cpu"] >= HEAVY_CPU or info["mb"] >= HEAVY_MB or pid in gpu
        if not heavy or (DESKTOP.match(info["name"]) and info["cpu"] < HEAVY_CPU):
            continue
        path = read("/proc/%d/cgroup" % pid)
        if any(group and (group + "\n" in path or group + "/" in path) for group in cgroups):
            continue
        command = words(pid)
        # the script or module only: the rest of a command line can hold a secret
        target = command[command.index("-m") + 1] if "-m" in command[:-1] else next(
            (os.path.basename(word) for word in command[1:4] if re.search(r"\.(py|sh|js|mjs|jar)$", word)), "")
        about = "%d%% CPU%s" % (info["cpu"], ", on the GPU" if pid in gpu else "")
        found.append(job(" ".join(filter(None, (info["name"], target))), "Process", "running", folder(pid), about=about,
                         since=info["since"], memory=info["mb"], pids=[pid]))
    return found


def health():
    memory = {line.split(":")[0]: int(line.split()[1]) // 1024 for line in read("/proc/meminfo").splitlines()}
    disk = shutil.disk_usage("/")
    result = {"cores": os.cpu_count(), "load": list(os.getloadavg()), "uptime": float(read("/proc/uptime").split()[0]),
              "memory_mb": [memory["MemTotal"] - memory["MemAvailable"], memory["MemTotal"]],
              "swap_mb": [memory["SwapTotal"] - memory["SwapFree"], memory["SwapTotal"]],
              "disk_gb": [disk.used // 10 ** 9, disk.total // 10 ** 9], "gpu": None}
    card = run("nvidia-smi", "--query-gpu=name,utilization.gpu,memory.used,memory.total", "--format=csv,noheader,nounits").splitlines()
    if card and card[0].count(",") == 3:
        name, busy, used, total = [part.strip() for part in card[0].split(",")]
        if busy.isdigit() and used.isdigit():
            result["gpu"] = {"name": name, "busy": int(busy), "memory_mb": [int(used), int(total)]}
    return result


def main():
    global PROCESSES
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--name", required=True)
    parser.add_argument("--role", default="")
    parser.add_argument("--keep-clear", action="store_true", help="nothing of mine should run here: the page warns if something does")
    parser.add_argument("--service-user", action="append", default=[], help="another account that runs services of mine here")
    options = parser.parse_args()

    before = processes()
    time.sleep(1)
    PROCESSES = processes()
    ticks = os.sysconf("SC_CLK_TCK")
    for pid, info in PROCESSES.items():
        info["cpu"] = round(100 * (info["ticks"] - before[pid]["ticks"]) / ticks) if pid in before else 0
    gpu = {int(line) for line in run("nvidia-smi", "--query-compute-apps=pid", "--format=csv,noheader").split() if line.isdigit()}

    jobs = units("user") + units("system", options.service_user) + supervisor() + pm2() + docker() + cron() + claude_sessions()
    jobs += strays({pid for item in jobs for pid in item["pids"]}, [item.get("cgroup") for item in jobs], gpu)
    for item in jobs:
        item.pop("pids")
        item.pop("cgroup", None)
    others = memory_of(pid for pid, info in PROCESSES.items() if not info["mine"] and info["owner"] >= 1000 and info["owner"] < 60000)
    print(json.dumps({"name": options.name, "role": options.role, "keep_clear": options.keep_clear, "time": time.time(),
                      "health": health(), "others_mb": others, "jobs": jobs}))


if __name__ == "__main__":
    main()
