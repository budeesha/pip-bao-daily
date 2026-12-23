---
name: pip-bao-daily
description: Make and publish the daily "Pip & Bao" podcast Short, where a plush penguin and panda share 5 verified things about today's date, and hand it over for posting. Use for "make today's Pip & Bao", the daily scheduled run, new clips for Pip or Bao, or changes to this series.
---

# Pip & Bao: 5 things about today

A ~60-second vertical Short. Pip (an excited plush penguin) tells five verified facts about today's date. Bao (a
sleepy plush panda with a coffee mug) answers each with a dry one-liner. Both hosts are drawn and animated in code by
`scripts/characters.py` (soft plush look: shaded felt, seams, button eyes, fabric fuzz) in a cozy podcast studio, with
mouths synced to the voice. No AI video and no clip files. On top: Kokoro voices, animated B-roll scenes, captions,
fact cards and a light music bed. Each run makes the episode for the next 7:00 am US Eastern posting time.

**Audience: the United States.** Facts, wording, spelling and posting time are chosen for US viewers.

**Check first that the episode isn't already made:** run `python3 .claude/skills/pip-bao-daily/scripts/when.py`. It prints the
episode `date`, its weekday, the posting time (7:00 am US Eastern on that date) and the latest hand-over time. If
`https://raw.githubusercontent.com/budeesha/pip-bao-daily/refs/heads/claude/<date>/posts/<date>.json` can already be
downloaded, that episode is handed over: stop.

GitHub renders the video (`.github/workflows/render.yml`), so nothing has to be installed here. This repository is
public: keep ids, keys and personal details out of every file, commit and branch name.

## 1. Branch

Work on a branch named exactly `claude/<date>`, made from the latest `origin/main`. Never push to `main`.

## 2. Find five facts for today (the most important step)

Use the `date` from `when.py`. Search the web and pick five facts for this calendar day for a **US audience**:
- **At least 3 of the 5 must be American**, chosen from:
  - US history: American firsts, inventions, NASA missions, records, famous openings and launches;
  - a famous American birthday (actor, musician, athlete, inventor), named in words only, never a photo or likeness;
  - a US "National Day" for that date, such as National Cookie Day. Check it on nationaldaycalendar.com and say it
    as "It's National ___ Day!";
  - US sport or pop culture tied to the date.
- 1-2 facts can be global for variety: a world first, a space or nature event, a well-known holiday.
- Use at least three different kinds across the five, and put the most exciting US fact first or last.

Rules for every fact:
- **Verified:** open at least one reliable source page (encyclopedia, museum, official body or major news site) and
  confirm the exact date, year and every number you say. Put the URLs in `sources`. A fact you can't confirm is
  dropped, never guessed.
- **Upbeat and safe:** skip wars, attacks, disasters, deaths, crimes and divisive politics. Religious days are fine,
  stated respectfully.
- **Short:** one striking detail per fact, in plain words a 10-year-old understands.

## 3. Write `episode.json` (in the top folder)

Follow `reference/episode_format.md`. `reference/example_episode.json` is a complete episode to copy the shape from.
- Intro (card 0): Pip wakes Bao ("Psst! Bao! …"), Bao grumbles, Pip announces the date and "five things". Vary
  this wording every day.
- Each fact: Pip's line (≤ 30 words, "Number one!" …), then Bao's reply (≤ 10 words, dry and kind). Use `"clip":
  "surprised"` on Bao's most amazed reply.
- Outro (card 6): Pip asks people to follow (`"clip": "wave"`), Bao has the last sleepy word (`"clip": "yawn"`).
- One B-roll `scene` per fact card. Pick the template that shows the fact best, and give every fact a different
  palette and colour.
- YouTube title and description as in the format file, in US English with US-style dates ("December 13").
- Use American spelling and units (color, favorite, miles, °F).

## 4. Render on GitHub (~5 min)

```bash
export WORKDIR=.; python3 .claude/skills/pip-bao-daily/scripts/check.py episode
git add episode.json && git commit -m "Episode <date>" && git push -u origin claude/<date>
bash tools/wait.sh      # up to 9 minutes; run it again while it says "Still waiting"
```
It downloads `results/sheet.jpg` (one frame every 2 s), `results/log.txt` (shot list, total length, sound level) and
`results/final.mp4`. If the total is under 55 s or over 75 s, adjust the lines. Every new push of `episode.json` renders again.

## 5. Check before handing over

Look at `results/sheet.jpg` and confirm all of these:
- every shot shows one host or one B-roll scene, and the host looks right (face clear of the fact card, mouth moving
  only while that host speaks, mug and arms in sensible places);
- captions are spelled right and readable, and no scene text collides with them (the band y 1450-1650);
- the fact cards match the facts;
- no text runs off screen.

The log must end with `CHECK OK video`. If something is wrong, fix `episode.json`, push and check again, twice at most.

## 6. Hand over

Only when step 5 passed and every fact has a source:
1. Write `posts/<date>.json` with a JSON library: exactly two text fields, `title` and `description`, the same as
   `youtube` in `episode.json`. No `<` or `>` anywhere. Don't add a time.
2. Commit only that file to `claude/<date>` and push. Don't change `episode.json` or render again after this.
3. Confirm that `https://github.com/budeesha/pip-bao-daily/releases/download/video-<date>/video.mp4` and the
   `raw.githubusercontent.com` address of the post file can both be downloaded.

The owner's own job looks for that file through the night, uploads the video to the right channel and sets the time.
You can't see the upload, so say the video is handed over, not that it is scheduled. If the checks still fail, don't hand it over.

## Changing how Pip and Bao look or move

See `reference/characters.md`. Preview every pose with `python3 .claude/skills/pip-bao-daily/scripts/characters.py poses.jpg`
and look at it before rendering an episode with the change. Only the owner changes this on `main`.
