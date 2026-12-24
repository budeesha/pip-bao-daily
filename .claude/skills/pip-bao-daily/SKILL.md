---
name: pip-bao-daily
description: Make and publish the daily "Pip & Bao" podcast Short, where a 3D toy penguin and panda share 5 verified things about today's date, and hand it over for posting. Use for "make today's Pip & Bao", the daily scheduled run, new clips for Pip or Bao, or changes to this series.
---

# Pip & Bao: 5 things about today

A ~45-second vertical Short. It opens with a question about the best fact. Pip (an excited penguin) then tells five verified facts about today's date. Bao (a
sleepy panda with a coffee mug) answers each with a dry one-liner. Everything is a 3D toy world made in code (`3d/`,
Three.js): the podcast studio, and a floating island for each fact with a 3D object and, when there is a good free one, a
real photo of the person or place in a gold frame. Kokoro voices with synced mouths, captions and light music. Each run makes the episode for the next 7:00 am US Eastern posting time.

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
  - a famous American birthday (actor, musician, athlete, inventor), (a photo only by the rules in step 3);
  - a US "National Day" for that date, such as National Cookie Day. Check it on timeanddate.com or dictionary.com and say it
    as "It's National ___ Day!";
  - US sport or pop culture tied to the date.
- 1-2 facts can be global for variety: a world first, a space or nature event, a well-known holiday.
- Use at least three different kinds across the five, and put the most exciting US fact **first**: the title, the opening
  question and the first picture are all about it. Choose one that makes a stranger curious without knowing the date.

Rules for every fact:
- **Sites the scheduled run can open:** its network settings allow only a list of sites. Pick source pages from these:
  wikipedia.org, nasa.gov, si.edu, loc.gov, archives.gov, nps.gov, history.com, timeanddate.com,
  dictionary.com, guinnessworldrecords.com. (britannica.com and nationaldaycalendar.com refuse automatic readers.) If one is refused, use another from the list. Stop only
  when all of them are refused, and then name the blocked sites in the report.
- **Verified:** open at least one reliable source page (encyclopedia, museum, official body or major news site) and
  confirm the exact date, year and every number you say. Put the URLs in `sources`. A fact you can't confirm is
  dropped, never guessed.
- **Upbeat and safe:** skip wars, attacks, disasters, deaths, crimes and divisive politics. Religious days are fine,
  stated respectfully.
- **Short:** one striking detail per fact, in plain words a 10-year-old understands.

## 3. Write `episode.json` (in the top folder)

Follow `reference/episode_format.md`. `reference/example_episode.json` is a complete episode to copy the shape from.
- Intro (card 0), 2 lines only: Pip asks one curious question about fact 1 (≤ 11 words, no greeting, no date), and Bao wakes up
  with a reaction (≤ 5 words). Fact 1 answers the question. `hook` is the same question in 2 to 5 words, in big letters.
  The question must be honest: the video really answers it, and nothing is exaggerated. Vary the kind of question every day.
- Each fact: Pip's line (≤ 18 words, "Number one!" …), then Bao's reply (≤ 5 words, dry and kind). At most 125 words in the whole episode. Use `"clip":
  "surprised"` on Bao's most amazed reply.
- Outro (card 6): Pip asks people to follow, in ≤ 6 words (`"clip": "wave"`), Bao has the last sleepy word (`"clip": "yawn"`).
- One `scene` per fact card. Pick the template and 3D object that show the fact best, and give every fact a different
  palette and colour.
- A real `photo` on 3 to 5 of the facts (see below).
- YouTube title and description as in the format file, in US English with US-style dates ("December 13").
- Use American spelling and units (color, favorite, miles, °F).

### Real photos

Photos come only from Wikimedia Commons, and only public domain, CC0 or CC BY (not CC BY-SA). Find them like this:
1. `python3 tools/photos.py find "Frank Sinatra 1947"` lists usable photos and puts previews in `results/find.jpg`: look at it.
2. If that is blocked here, search the web for `commons.wikimedia.org File: <subject>` and open the file's page with WebFetch.
   Read the licence and what the photo shows. Then you see the photo itself in step 5.
3. Put the exact file name in the scene's `photo.commons`. Never save photos in this repository: GitHub downloads them, checks
   the licence again, writes the credits, and shows only the 3D object when a photo can't be used.

Rules for every photo:
- It must really show that person, place, object or moment. Read the file's description. If you are not sure, leave the photo out.
- People: only someone who has died, or people in a news photo of the historic moment itself. For a living person show a
  place or an object, or no photo. Never a child, a private person, a mugshot, or a sick, injured or dead person.
- No AI-made pictures, drawings presented as photos, logos, posters, film stills, or pictures with a watermark.
- Clear and bright enough to read on a phone in 2 seconds, with one main subject.

## 4. Render on GitHub (10 to 60 min)

```bash
export WORKDIR=.; python3 .claude/skills/pip-bao-daily/scripts/check.py episode
git add episode.json && git commit -m "Episode <date>" && git push -u origin claude/<date>
bash tools/wait.sh      # up to 9 minutes; run it again while it says "Still waiting"
```
It downloads `results/sheet.jpg` (one frame every 2 s), `results/photos.jpg` (the photos), `results/log.txt` (photos used,
length, sound level), `results/post.json` (title and description with the photo credits) and `results/final.mp4`.
If the total is under 38 s or over 52 s, adjust the lines. Every new push of `episode.json` renders again.

## 5. Check before handing over

Look at `results/sheet.jpg` and `results/photos.jpg`, and take full-size frames with ffmpeg where a detail is too small to judge.
Confirm all of these:
- every photo shows the right subject and follows the photo rules, the main subject is inside the frame, and Pip does not cover
  a face (move the crop with `focus`, or Pip with `"pip": "right"`);
- a `PHOTO … SKIPPED` line in the log is fine, but choose another photo if fewer than 3 are left and you are rendering again anyway;
- the studio, the islands and both hosts look right, with nothing cut off;
- captions are spelled right and readable, and no other text touches them;
- the first picture makes sense without sound: the question is readable, and the object on the desk fits it;
- the fact cards match the facts;
- no text runs off screen.

The log must end with `CHECK OK video`. If something is wrong, fix `episode.json`, push and check again, twice at most.

## 6. Hand over

Only when step 5 passed and every fact has a source:
1. Write `posts/<date>.json` with a JSON library: exactly two text fields, `title` and `description`, both
   copied unchanged from `results/post.json` of the final render (it has the photo credits, which the licences require). No `<` or `>` anywhere. Don't add a time.
2. Commit only that file to `claude/<date>` and push. Don't change `episode.json` or render again after this.
3. Confirm that `https://github.com/budeesha/pip-bao-daily/releases/download/video-<date>/video.mp4` and the
   `raw.githubusercontent.com` address of the post file can both be downloaded.

The owner's own job looks for that file through the night, uploads the video to the right channel and sets the time.
You can't see the upload, so say the video is handed over, not that it is scheduled. If the checks still fail, don't hand it over.

## Changing how Pip and Bao look or move

See the comments in `3d/public/pip/`: `hosts.js` (Pip and Bao), `studio.js`, `things.js` (3D objects), `worlds.js` (islands and the
photo frame), `show.js` (shots, camera, words). Test on a branch named `claude/3d-<something>`: GitHub renders it when
`episode.json` changes, and it can never be handed over. Only the owner changes this on `main`.
