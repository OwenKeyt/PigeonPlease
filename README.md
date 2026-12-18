# Pigeon, Please!


NOTE: It is playable in browser at owenkeyt.github.io/PigeonPlease


also note that this read-me is AI Generated


A one-screen browser game about running a carrier-pigeon post office with the
**Pigeonhole Principle**. Customers hand over order slips; you stamp ACCEPT or
DENIED. Accept and you must build a valid solution on the prop and ring the bell.
Deny and you file a Violation Ticket with the real mathematical proof (or build a
counterexample on the prop). Every decision ends with a chalk proof. Three wrong
calls in one day and you are demoted to Feather Sweeper.

Four fixed days, three customers each (six possible orders, six impossible):

| Day | Prop | Idea |
|-----|------|------|
| 1 | Wooden Cubbies | Generalized PHP: N birds in k cubbies puts at least ⌈N/k⌉ in one |
| 2 | Mystery Mailbag | Worst-case guarantees, k(m−1)+1 draws; complement pairing |
| 3 | Rooftop Blueprint | Geometric PHP: 4 one-metre rooms, 5 birds, two within √2 m |
| 4 | Telegraph Wire | Friend counts 0…n−1 can't all appear; Ramsey R(3,3) = 6 |

## Run it

Double-click `index.html`. It also works uploaded as-is to itch.io or GitHub Pages.
No build step, no frameworks, no audio files. Fonts (Patrick Hand, Chewy) come
from jsDelivr; offline it falls back to Comic Sans MS / Chalkboard SE / cursive.

## Controls

| Input | Action |
|-------|--------|
| Click | Everything: pick up a stamp, slam the slip, place pigeons, tick the ticket, ring the bell |
| Drag | Pigeons (cubbies, roof) |
| Right-click, or click near the stamps | Put a held stamp down |
| M | Mute / unmute |
| L | Open / close the ledger (not during a board) |
| G | Toggle the art guides |
| Esc | Close the ledger, or put the stamp down |
| Enter / Space | Close a tutorial card |

## Files

```
index.html            <canvas id="stage" 1280x720> + the five scripts
style.css             page colour, 16:9 letterbox
js/sketch.js          drawing helpers + Art slot loader   (Sketch, U, Art / Assets)
js/audio.js           procedural Web Audio effects        (Sfx)
js/levels.js          days, customers, tickets, tips      (CATS, DAYS, LEVELS, BASE_TIP, finalizeLevel)
js/props.js           the four props + the pigeon         (Pigeon, Props)
js/game.js            loop, room, flow, UI, lighting, art-slot list  (window.__pigeon)
assets/               the artist's PNGs (see ART_GUIDE.md)
templates/            one <slot>_TEMPLATE.png per art slot
tools/templates.html  lists every slot with notes and renders the templates
```

## Art

Every picture is the artist's own PNG in `assets/`, loaded by slot name. Until a
drawing exists the game shows a flat grey stand-in (required slots) or a plain
fallback (optional slots), so it is always playable. Drop a PNG in, reload, press
**G**: green outlines are loaded drawings, orange are still missing. See
`ART_GUIDE.md` for the full slot table.

## Saving

`localStorage` key `pigeonPlease.save.v1` holds
`{ completed: [bool × 4], day, seen: {tutorial: true}, coins }`. Strikes don't
carry over between days. A corrupt or missing save is ignored.

## Debug hook

`window.__pigeon = { G, startDay, LEVELS, DAYS, propToScreen, slipXf, nextCustomer, openTut, pop, Art }`
for automated tests (Playwright works).
