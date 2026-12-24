# episode.json

One file describes the whole episode. `example_episode.json` (December 24) is a complete, working example.

```json
{
  "date": "YYYY-MM-DD",
  "slug": "pip-bao-YYYY-MM-DD",
  "hook": ["WHY TRACK", "SANTA?"],
  "lines": [ {"who": "pip" | "bao", "text": "caption + spoken text", "card": 0-6, "clip": "optional kind", "say": "optional spoken text if it must differ from the caption"} ],
  "cards": [ 7 cards: 0 = intro, 1-5 = the five facts, 6 = outro ],
  "youtube": {"title": "...", "description": "..."},
  "sources": ["one or more URLs per fact"]
}
```

## lines
- Order: 2 intro lines (card 0: Pip's question about fact 1, Bao's reaction) → for each fact: Pip's fact line + Bao's reply (cards 1-5) → 2 outro lines (card 6).
- Pip states the fact in one or two sentences (max 18 words), starting "Number one!" … "Number five!".
- Bao answers in one short sleepy, dry line (max 5 words). Kind, never mean; on religious, national or serious
  facts Bao is respectful (surprise or quiet approval, not a joke about the subject).
- `say` lets the voice read something different from the caption (e.g. caption "1901", say "nineteen oh one" only
  if Kokoro misreads it; normally leave it out).
- `clip` asks for a pose for that line: `surprised` or `yawn` (Bao), `wave` (Pip). None is the normal talking pose. Bao sips
  coffee and falls asleep by himself. The mouth always follows the voice.
- At most 125 words in all. The finished video should be 38 to 52 seconds (the log prints the total length).

## hook
The big words of the opening: the same question as Pip's first line, in 1 or 2 lines of at most 14 characters each, in capitals.
The date and "5 THINGS" are added under it automatically. The 3D object of card 1 stands on the desk from the first moment, so
choose an `icon` for card 1 that fits the question.

## cards
`{"n": "1", "year": "1901", "title": "First radio signal across the Atlantic", "color": "#29B6F6", "scene": {...}, "icon": "optional"}`
- Card 0: `n` "", `year` like "DEC 12", title "5 things about today", scene `calendar`.
- Card 6: `n` "", `year` "SEE YOU!", title "Follow for more amazing days", `icon` "calendar", no scene.
- Use a different `color` and scene `palette` for every fact.
- Title ≤ 6 words. Years for recurring days: "EVERY YEAR".

## scene templates (the floating island shown while Pip keeps talking)
Text keys: `top` (big yellow, at most 22 characters), `bottom` (small label under it, at most 40), `mid` (low on the screen, at
most 24; with `counter` it says what the number is).
Palettes: night, purple, forest, ocean, wine, sunset, space, gold, teal, rose.
Icons: radio, music, mic, globe, rocket, book, trophy, bulb, star, heart, flower, building, plane, film, atom, ball,
crown, paw, cake, flag (+ `flag_colors`: list of stripe colours top to bottom, and optional `flag_widths`: how thick each
stripe is, such as [6, 1, 6]), calendar (+ `month`, `day`).

| template | use for | extra keys |
|---|---|---|
| `calendar` | the intro | `month`, `day` |
| `icon_hero` | a person, invention, event | `icon`, `palette` |
| `counter` | a striking number | `number`, `prefix`, `suffix`, `commas` (true), `icon`, `palette` |
| `travel_arc` | something crossing a distance | `icon_from`, `icon_to`, `from`, `to` (place names), `palette` |
| `celebration` | holidays, independence, festivals | `colors` (firework colours), `icon`, `flag_colors`, `palette` |
| `then_now` | "N years ago" anniversaries | `then` (year), `now` (this year), `icon`, `palette` |

Icons are never a real person: for a famous birthday use an object (mic, film, book, trophy, ball…).
Use `flag` only for flags made of plain horizontal stripes, in their real colours (Kenya is fine without its shield). For the US flag use a photo or `star`.

## photo (optional, inside a fact's `scene`)
`"photo": {"commons": "File:Frank Sinatra by Gottlieb c1947- 2 (cropped).jpg", "caption": "Frank Sinatra", "shape": 1.0, "focus": [0.5, 0.3]}`
- `commons`: the exact file name on Wikimedia Commons, starting with `File:`. SKILL.md has the rules for choosing it.
- `caption`: what it shows, at most 24 characters. Say when or where if that helps: "Marconi, 1901".
- `shape`: width divided by height of the frame, 0.85 to 1.35 (default: near the photo's own shape). The photo is cropped to it.
- `focus`: which part to keep, [left to right, top to bottom] from 0 to 1 (default [0.5, 0.5]).
- `pip`: "right" puts Pip at the lower right corner, for a photo with something important at the lower left (default left).
- `when`: "last" shows the 3D object first and the photo after it. Use it with `counter`, or when the photo fits the end of the line.

## youtube
- `title` ≤ 60 characters, ends with `#shorts`. It is the opening question or a surprising true claim about fact 1, e.g.
  "Why Does the Military Track Santa? 🎅🐧🐼 #shorts". Never "5 Things About …", no date, and nothing the video doesn't answer.
- `description`: one sentence listing the five facts and naming the date ("5 things about December 24: …"), then 4-6 hashtags for US discovery, e.g.
  `#onthisday #nationalday #history #funfacts #didyouknow #shorts` (add one topical tag such as `#nasa`).
