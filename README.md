# Pip & Bao daily

Code for a daily "5 things about today" Short. Pip, a plush penguin, tells five facts and Bao, a sleepy panda, answers.
Both are drawn and animated in code, with free Kokoro voices.

- `episode.json` describes one episode. Pushing it to a `claude/<date>` branch makes GitHub render it (`.github/workflows/render.yml`).
- The result goes to the release `run-<commit>`, and a finished video also to `video-<date>`.
- The steps and all scripts are in `.claude/skills/pip-bao-daily`.
