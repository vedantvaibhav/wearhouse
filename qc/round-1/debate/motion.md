# QC round 1 · Debate · Motion

## 1. Challenges to the other reviewers

**Engineer**
- **M3, the hero picture as LCP: agreed, with a motion-side answer.**
  - The hero media should never start at `opacity:0`. Animate it with `transform` only (40px rise, the same 1.1s ease) and no fade, starting with the h1, not 600ms later.
  - Don't use 0.01 opacity as a workaround. A picture that rises from invisible at 1% still reads as a fade, and it is fragile with LCP heuristics.
  - The frame stays solid on first paint, so the rhythm holds and the preload pays off.
  - The text can keep its fade. Its LCP cost is about 300ms, and the h1 is not the image.
- **M3, the footer as LCP: `visibility:hidden` is fine, with conditions.**
  - Gate it with `html.lp-motion`, so the footer still shows with no JS.
  - Show it at least one viewport early, from the existing passive scroll handler. An End-key jump must never uncover an empty frame.
  - No fade. Visibility doesn't change layout, so there is no shift.
  - Skip `content-visibility:auto`. The sticky footer is geometrically in view, so it won't skip.
- **M4, poster on first `pick()`: no.** The tab would fade in over a blank frame while the poster loads, which is the same dip as my nit #6, only worse. Set `poster` when `#day-one` comes within about one viewport (IO `rootMargin:100%`).
- **M6 and N9:** agreed.
  - The pause button must be absolutely positioned over the frame, so it causes no shift.
  - Under `reduce`, show `controls`.
  - The engineer says the video "pauses when you leave the tab" but missed that it **keeps looping after you scroll away**. I measured it playing at t=9.9s off screen. Pause and resume it with an IntersectionObserver.
- **M2, CSS subset: agreed. The motion risk is in what the subset keeps.** It must carry:
  - the `--motion-*` tokens;
  - the `.sleeve` transitions;
  - the reduced-motion blocks in components.css (line 26) and app.css.

  Rerun my `getAnimations()` audit after the cut.

**Design critic**
- **B1 severity: I'd call it major, not blocker.** It is one pane of six, the rest of the page works, and the fix is CSS. I agree it must be fixed.
- **M1 fix: endorsed, because it also fixes motion.** Stack every pane in one grid cell, with `visibility:hidden` and `inert` on inactive panes instead of `display:none`.
  - The box takes the height of the tallest pane, so a tab switch can never shift layout.
  - The outgoing pane can stay put for about 200ms while the new one fades in on opacity. That gives a true cross-fade and closes my nit #6.
  - Don't animate `height` or `max-height` to cover the difference.
- **"Anchor jumps leave sections hidden until they scroll into view": they missed the risk here.** With per-element observers, anything you jump past stays hidden until it is crossed again. On each observer callback, reveal anything already above the viewport (`rect.bottom < 0`) instantly, with no transition.
- **m13 is the same issue as engineer M6 and my #3.** Merge them into one fix: IO pause, a pause button, and `controls` under reduce.
- **m5, the hero is a thumbnail on phones:** the builder's wall-as-hero proposal solves it, and it also solves design M2 and copy B2.

**Copy**
- I have no disagreements on motion grounds.
  - A rewritten hero line (B3) keeps the four-step intro. Keep the line at two lines at 1440, or the 120ms rhythm stretches.
  - If a "Demo" label is added (copy M1), it joins the intro as step `--d:0`. It must not be a fifth element entering late.
- **Missed:** "Make with Sloosh: … from the first draft" sits next to a pane that switches instantly. That is fine. I flag nothing else.

## 2. Top 8 fixes, ranked

1. **Major: main CTA leads to a sign-in wall.** Point it at the demo entry (engineer MAJ1 and copy B1).
2. **Major: reveals fire too early.** Use per-element observers, and give the shelf drop its own trigger, so the reveals and the drop play on screen. My #1 shows 0% of the drop on screen at 250px/s.
3. **Major: content built by JS.** Move the wall, cards and library into static HTML, so the page is complete without JS and the drop is pure CSS (my #2).
4. **Major: hero LCP.** The hero media rises with transform only and is never at opacity 0, and the footer is not a first-paint candidate (engineer M3).
5. **Major: split media box.** Stack the panes in one grid cell, which gives no tab shift, a true cross-fade and no overflow (design B1 and M1).
6. **Minor: video.**
   - Pause it off screen.
   - Add a pause button, and `controls` under reduce.
   - Set the poster as the section approaches (my #3, engineer M4 and M6, design m13).
7. **Minor: motion tokens.** Put landing motion values into `--motion-*` tokens and use one stagger (60ms) for reveals, sleeves and the library (my #4 and #7).
8. **Nit: housekeeping.**
   - Gate the animations of panes that start selected behind a user pick.
   - Reveal sections skipped by an anchor jump instantly.
   - Leave the colour-fill hover transitions as they are (my #5, #8).

## 3. The builder's proposals

- **(a) CTA to `/?demo=olio`: yes.**
  - The engineer's `guard()` route works.
  - Bonus: the app's own `.is-arriving` shelf animation (app.css 576–578, sleeve-drop 460ms with a 45ms stagger) then plays on arrival. That matches the landing's drop, so the hand-off feels continuous.
  - Make sure it also honours reduce. It does today, through app.css line 593.
- **(b) Hero becomes the live nine-shelf wall with the drop as the intro: yes. It is the strongest motion fix**, because an above-the-fold drop is always seen. Conditions:
  - **Timing.** The window frame and planks are painted solid from the first frame (LCP, no fade). The text rises as now. Sleeves drop from about 360ms, 60ms apart, 720ms with the hop ease. Labels follow by 1.5s. All of this happens once per session; on later visits the sleeves are simply there.
  - **No shift.**
    - Put the wall in static HTML.
    - Do the 5+4 or 3+3+3 split in CSS grid, not with the current JS `innerHTML` rebuild on `matchMedia`.
    - Size each cover with `aspect-ratio` and its ground colour, so the blob or SVG art filling in later never moves anything.
  - **Mobile at 390×844.** Three planks plus the hero text won't fit on screen, so rows 2 and 3 would drop off screen again.
    - Drop only the rows that are visible on load.
    - Rows below give each its own IO trigger (about 35%).
    - Or show only the first plank in the hero on phones.
    - Measure it again with my `shelfvis.js`.
  - **Avoid overlap.** Hover lift (`transform` 520ms) and the drop (`translate`) are separate properties, so they don't fight. Keep it that way. Don't fold the drop into `transform`.
  - **Avoid repetition.** The 3×3 shelf list below gets a plain 24px reveal per row, not a second drop. The signature should happen once.
- **(c) Per-element reveals at about 35%: yes, with a tweak.**
  - Use 35% for media and boards, and `threshold:0` with `rootMargin:'0px 0px -15% 0px'` for text. Thirty-five percent of a short line fires too late, and a very tall element may never reach it.
  - Work out the stagger within each callback batch, and cap it at 3 steps (210ms) so late items don't wait.
  - Keep "once" and `unobserve`.
- **(d) Static HTML: yes.** Keep the `<head>` class gating as it is: no JS or reduced motion means `<html>` has no motion class, so everything is simply there. JS only adds the tabs, the video and the reveals.
