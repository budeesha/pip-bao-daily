# Pip & Bao daily

Code for a daily "5 things about today" Short in 3D. Pip, a penguin, tells five facts and Bao, a sleepy panda, answers.
Everything is made in code with Three.js (`3d/`), with free Kokoro voices and real photos from Wikimedia Commons.

- `episode.json` describes one episode. Pushing it to a `claude/<date>` branch makes GitHub render it (`.github/workflows/render.yml`).
- `tools/photos.py` finds the photos, allows only public domain, CC0 and CC BY, and writes the credits.
- The result goes to the release `run-<commit>`, and a finished episode also to `video-<date>`.
- The steps are in `.claude/skills/pip-bao-daily`.
