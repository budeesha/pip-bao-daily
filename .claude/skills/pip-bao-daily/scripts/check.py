"""Checks. `check.py episode`: the shape of episode.json before rendering. `check.py video`: the finished file."""
import datetime, json, os, subprocess, sys
WD = os.environ.get("WORKDIR", ".")
bad = []
if sys.argv[1] == "episode":
    ep = json.load(open(os.path.join(WD, "episode.json"), encoding="utf-8"))
    datetime.date.fromisoformat(ep["date"]); assert len(ep["date"]) == 10
    if len(ep["cards"]) != 7: bad.append("there must be 7 cards")
    if any(L["who"] not in ("pip", "bao") or not 0 <= L.get("card", 0) <= 6 for L in ep["lines"]): bad.append("a line has a wrong speaker or card")
    if {L.get("card", 0) for L in ep["lines"]} != set(range(7)): bad.append("every card needs at least one line")
    if not ep.get("sources") or len(ep["sources"]) < 5: bad.append("every fact needs a source")
    y = ep["youtube"]
    hook, words = ep.get("hook") or [], sum(len(L["text"].split()) for L in ep["lines"])
    if not 1 <= len(hook) <= 2 or any(not 1 <= len(h) <= 14 for h in hook): bad.append("hook must be 1 or 2 lines of at most 14 characters")
    if [L["who"] for L in ep["lines"] if L.get("card", 0) == 0] != ["pip", "bao"]: bad.append("the intro must be 2 lines: Pip's question, then Bao")
    if y["title"].lower().startswith("5 things"): bad.append("the YouTube title must be about the first fact, not '5 Things About'")
    if words > 125: bad.append(f"{words} words is too long: at most 125")
    for c in ep["cards"]:  # tools/photos.py checks the licence itself
        ph = (c.get("scene") or {}).get("photo")
        if ph and (not ph.get("commons", "").startswith("File:") or not 1 <= len(ph.get("caption", "")) <= 24): bad.append("a photo needs its Commons file name (File:...) and a caption of at most 24 characters")
    if not 1 <= len(y["title"]) <= 70 or set("<>") & set(y["title"] + y["description"]): bad.append("the title or description breaks a limit")
else:
    f = os.path.join(WD, "final.mp4")
    p = json.loads(subprocess.check_output(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", f]))
    v = [s for s in p["streams"] if s["codec_type"] == "video"]; a = [s for s in p["streams"] if s["codec_type"] == "audio"]
    sec = float(p["format"]["duration"])
    vol = subprocess.run(["ffmpeg", "-i", f, "-af", "volumedetect", "-vn", "-f", "null", "-"], capture_output=True, text=True).stderr
    mean = float(vol.split("mean_volume:")[1].split()[0])
    if not v or (v[0]["width"], v[0]["height"]) != (1080, 1920): bad.append("not 1080x1920")
    if not a or mean < -40: bad.append("no sound")
    if not 35 <= sec <= 55: bad.append("the length must be 35 to 55 seconds")
    print(f"VIDEO {sec:.1f} s, mean sound {mean} dB, {os.path.getsize(f) >> 20} MB")
if bad: sys.exit("CHECK FAILED: " + "; ".join(bad))
print("CHECK OK", sys.argv[1])
