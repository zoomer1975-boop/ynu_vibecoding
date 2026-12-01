import glob, os, sys
import yaml
import pathlib
ROOT = str(pathlib.Path(__file__).resolve().parents[2] / "plan_setup").replace("\\", "/")
errs = []; tasks = {}
for f in glob.glob(f"{ROOT}/phase-*/phase-*-tasks/*.md"):
    s = open(f, encoding="utf-8").read()
    if not s.startswith("---\n"): errs.append(f"no fm {f}"); continue
    fm = yaml.safe_load(s.split("---\n")[1])
    for k in ["id", "status", "depends_on", "acceptance_criteria", "verification"]:
        if k not in fm: errs.append(f"{f} missing {k}")
    if fm["id"] != os.path.basename(f)[:-3]: errs.append(f"id mismatch {f}")
    if fm["status"] not in ["pending", "in_progress", "blocked", "failed", "completed"]: errs.append(f"bad status {f}")
    if not isinstance(fm.get("phase"), str): errs.append(f"phase not str {f}")
    tasks[fm["id"]] = fm
for t, fm in tasks.items():
    for d in fm["depends_on"]:
        if d not in tasks: errs.append(f"{t} dep missing {d}")
        elif d[:8] > t[:8]: errs.append(f"{t} depends on later phase {d}")
# cycle check
state = {}
def visit(n, stack):
    if state.get(n) == 1: errs.append("cycle " + "->".join(stack + [n])); return
    if state.get(n) == 2: return
    state[n] = 1
    for d in tasks[n]["depends_on"]:
        if d in tasks: visit(d, stack + [n])
    state[n] = 2
for t in tasks: visit(t, [])
print(len(tasks), "tasks;", "errors:", errs or "none")
