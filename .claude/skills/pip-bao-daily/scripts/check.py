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
    here = os.path.join(os.path.dirname(os.path.abspath(__file__)), *[".."] * 4, "3d", "public", "photos")
    for c in ep["cards"]:  # real photos: only free licences, and the photographer named when the licence asks for it
        ph = (c.get("scene") or {}).get("photo")
        if not ph: continue
        if not os.path.isfile(os.path.join(here, ph["file"])): bad.append("photo file missing: " + ph["file"])
        lic = ph.get("license", "")
        if lic not in ("Public domain", "CC0") and not (lic.startswith("CC BY ") and lic[6:] in ("2.0", "2.5", "3.0", "4.0")): bad.append("photo licence not allowed: " + lic)
        if not ph.get("source", "").startswith("https://") or not ph.get("caption"): bad.append("a photo needs a source and a caption")
        if lic.startswith("CC BY") and (not ph.get("credit") or ph["source"] not in y["description"]): bad.append("a CC BY photo needs its credit in the video and the description")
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
    if not 50 <= sec <= 85: bad.append("the length must be 50 to 85 seconds")
    print(f"VIDEO {sec:.1f} s, mean sound {mean} dB, {os.path.getsize(f) >> 20} MB")
if bad: sys.exit("CHECK FAILED: " + "; ".join(bad))
print("CHECK OK", sys.argv[1])
