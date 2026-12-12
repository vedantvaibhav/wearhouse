# studia.co: how it looks, feels and works

Studied 2026-12-13 for Warehouse v2. Screenshots in `research/studia/` are reference only; nothing of theirs ships.

**Scope note.** The app itself sits behind a sign-in (Google or email, screenshot 02). There was no signed-in session available (the Chrome extension was disconnected; the app's own browser has no studia login), and we never type passwords. So everything below comes from the public site, whose hero is a live, auto-playing board demo, plus the step-by-step demo sections further down. Things we couldn't see first-hand are marked *(inferred)*.

## 1. Screens and states, in order

1. **Landing** (01). Pale grey page `#ebebeb`-ish. Logo top-left (pink hand-drawn flower + "studia"), two things top-right: a sign-in arrow icon and a hand-circled "get started". Big statement type, "helps you create … with your voice", wrapped around a small board window in the middle.
2. **Sign-in gate** (02). A small white card over a dimmed page: "messy ideas in, finished visuals out", one black "continue with google" button, "or", an email field, a grey "continue with email" button, privacy link. That's it.
3. **The board** (03). A white rounded window, almost empty. Only four things live on it besides the content:
   - top-right: two tiny round grey icon buttons (pause, mute) – demo-only chrome;
   - bottom-left: the **scribble agent**, a pink tangle-of-thread doodle, with a handwritten speech line next to it ("here you are, let's iterate?") and a small hand-drawn tail;
   - bottom-centre: a thin pink **voice waveform** line (the speak pill in its quiet state: just a line, no box);
   - bottom-right: the **references stack**, three or four polaroid-like thumbnails fanned and slightly rotated.
   Items on the board are loose images with lots of air between them, no frames, no labels, no grid.
4. **Marking** (05, 08, 12). You circle things by hand: a pink freehand loop appears around the object (or part of it). Each mark gets a small numbered badge (1, 2…). Marks can be on a whole card or on a region inside it.
5. **Speaking** (05). While you talk the bottom waveform animates in pink; the transcript appears as large text below/next to the board in quotes, with pink curly quotes.
6. **Thinking / loading** (06). A soft pink-lilac blurred glow fades in exactly where the answer will land, next to the marked source. No spinner, no progress bar.
7. **Answer landed** (07, 09). The glow resolves into the new image, placed beside the sources (to the right, aligned to their top). The mark loops fade away. Sources stay where they were.
8. **Keyboard mode** (13). A white rounded text card; the typed sentence carries inline chips: a tiny thumbnail of the marked thing + its number ("studia [img]1 works just as good with the keyboard [img]2 when you can't talk"). A round collapse button sits to its left.
9. **References** (11). References come in from photos texted to studia, from Are.na and from Pinterest. In the board they live in the corner stack; the stack is its memory of "things you like and hate".

## 2. Interactions

| Action | What happens |
| --- | --- |
| Circle something | Freehand pink loop + numbered badge. Several marks allowed. |
| Speak | Waveform wakes; words appear as you talk; marks referenced as "this", "this painting", "in this layout". |
| Type instead | Same sentence, marks show as inline thumbnail+number chips. |
| Send | Marks stay ~1s, a glow appears at the landing spot, the answer fades in beside the sources. |
| Tap the scribble *(inferred)* | Talks back in one handwritten line. Its idle state is a slowly re-drawing scribble. |
| Open references *(inferred)* | The corner stack fans out; references can be put on the board. |

## 3. Timings (watched frame by frame, ±0.5s)

- Mark loop draws on: ~0.6s, stroke animates like a pen.
- Voice line: always present, wiggles while listening; transcript words appear in sync.
- Gap from end of sentence to glow: ~1s.
- Glow (loading) sits: ~3–4s, slowly pulsing and drifting.
- Answer fade-in: ~0.5s, opacity + slight blur-to-sharp; no bounce, no slide.
- Marks fade out after the answer lands: ~0.4s.
- The demo loops every ~12s per example.

## 4. How few buttons, and where they live

- Landing: 2 (sign in, get started).
- Board: **0 real buttons on the canvas**. The demo shows two tiny round icons top-right (pause, mute). Everything else is a living thing in a corner: agent bottom-left, voice line bottom-centre, references bottom-right.
- No toolbar, no sidebar, no menus, no labels on items, no file names.
- Type: one rounded geometric sans for statements, a bouncy handwriting face for anything the agent says and for "get started". Pink is the only accent and only marks AI/marks/voice.

## 5. What we take (behaviour, not art)

1. One quiet canvas; objects float with lots of room.
2. Point first, then ask: marks get numbers, and the question shows them as chips.
3. One input that is both voice and text, quiet until used.
4. The answer lands next to the thing you pointed at, through a soft "glow where it will be" loading state.
5. A small character in a corner that speaks in single short lines.
6. Memory as a physical stack in a corner.
7. Exactly one accent colour that means "the AI is doing this".

We do **not** take their flower logo, the scribble character's look, their typefaces or their pink. Our agent is a Sloosh critter; our accent and type come from ShopOS.
