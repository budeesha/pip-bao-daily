# episode.json

One file describes the whole episode. `example_episode.json` (December 12) is a complete, working example.

```json
{
  "date": "YYYY-MM-DD",
  "slug": "pip-bao-YYYY-MM-DD",
  "lines": [ {"who": "pip" | "bao", "text": "caption + spoken text", "card": 0-6, "clip": "optional kind", "say": "optional spoken text if it must differ from the caption"} ],
  "cards": [ 7 cards: 0 = intro, 1-5 = the five facts, 6 = outro ],
  "youtube": {"title": "...", "description": "..."},
  "sources": ["one or more URLs per fact"]
}
```

## lines
- Order: 3 intro lines (card 0) → for each fact: Pip's fact line + Bao's reply (cards 1-5) → 2 outro lines (card 6).
- Pip states the fact in one or two sentences (max ~30 words), starting "Number one!" … "Number five!".
- Bao answers in one short sleepy, dry line (max ~10 words). Kind, never mean; on religious, national or serious
  facts Bao is respectful (surprise or quiet approval, not a joke about the subject).
- `say` lets the voice read something different from the caption (e.g. caption "1901", say "nineteen oh one" only
  if Kokoro misreads it; normally leave it out).
- `clip` asks for a pose for that line: `surprised`, `yawn`, `wave`, `react`, `listen`, `sip` (Bao only). Any other
  value, or none, is the normal talking pose. The mouth always follows the voice.
- Total speech should land between 50 and 65 seconds (render.py `plan` prints the total).

## cards
`{"n": "1", "year": "1901", "title": "First radio signal across the Atlantic", "color": "#29B6F6", "scene": {...}, "icon": "optional"}`
- Card 0: `n` "", `year` like "DEC 12", title "5 things about today", scene `calendar`.
- Card 6: `n` "", `year` "SEE YOU!", title "Follow for more amazing days", `icon` "calendar", no scene.
- Use a different `color` and scene `palette` for every fact.
- Title ≤ 6 words. Years for recurring days: "EVERY YEAR".

## scene templates (B-roll shown while Pip keeps talking)
All text keys are optional: `top` (y≈330), `mid` (y≈1330-1400), `bottom` (y≈1770). Keep each under ~30 characters.
Palettes: night, purple, forest, ocean, wine, sunset, space, gold, teal, rose.
Icons: radio, music, mic, globe, rocket, book, trophy, bulb, star, heart, flower, building, plane, film, atom, ball,
crown, paw, cake, flag (+ `flag_colors`: list of stripe colours top to bottom), calendar (+ `month`, `day`).

| template | use for | extra keys |
|---|---|---|
| `calendar` | the intro | `month`, `day` |
| `icon_hero` | a person, invention, event | `icon`, `palette` |
| `counter` | a striking number | `number`, `prefix`, `suffix`, `commas` (true), `icon`, `palette` |
| `travel_arc` | something crossing a distance | `icon_from`, `icon_to`, `from`, `to` (place names), `palette` |
| `celebration` | holidays, independence, festivals | `colors` (firework colours), `icon`, `flag_colors`, `palette` |
| `then_now` | "N years ago" anniversaries | `then` (year), `now` (this year), `icon`, `palette` |

Never draw a real person's likeness: for a famous birthday use an object icon (mic, film, book, trophy, ball…).
Use flags only with their real stripe colours, or don't use a flag.

## youtube
- `title` ≤ 70 characters, ends with `#shorts`, e.g. "5 Things About December 12 🐧🐼 #shorts".
- `description`: one sentence listing the five facts, then 4-6 hashtags for US discovery, e.g.
  `#onthisday #nationalday #history #funfacts #didyouknow #shorts` (add one topical tag such as `#nasa`).
