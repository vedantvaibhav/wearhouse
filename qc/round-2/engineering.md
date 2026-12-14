# QC round 2: Engineering

**Verdict.** Pass. All five round 1 should-fixes are fixed in b3c784b, in Chromium and WebKit. There are no page errors and no app console errors across all 82 Flows steps at 1440 and 390 in both engines. I found no regressions from the focus changes. One minor note on Settings tabs below.

Scope: commit b3c784b, served at :4317 (`js/app.js` and `css/app.css` are byte-identical to the worktree). Scripts and outputs: `/private/tmp/claude-502/s/463271098365/scratchpad/qc/engineering/r2/`. The round 1 scripts were reused, with `wh-next` read and written in localStorage.

## Findings

1. **Nice to have: Settings tabs have no arrow-key movement.** Where: `js/app.js:1070`. Settings tabs are `role="tab"` buttons that are all `tabindex=0`. ArrowRight, End and Home do not move between them (verified in both engines: focus stays on "People"). Tab and Enter work. This is not a regression from round 1. It is the same pattern as the other tablists at `:670`, `:874` and `:1156`. Smallest fix: either drop `role="tab"`, or add roving tabindex and arrow handling. Left to the Accessibility review.
2. **Nice to have: WebKit leaves focus on the body after clicking a Settings tab.** In WebKit, `document.activeElement` is BODY after the click and the next Tab goes to the first input. In Chromium focus stays on the clicked tab. Safari does not focus buttons on click, so this is normal engine behaviour. No change needed.
3. **Nice to have: focus drops to the body after Delete from the row menu.** Where: ShopOS Skills table, ⋯ menu then Delete. The Undo toast appears and Undo restores the row (6 to 5 to 6 rows). `activeElement` is BODY in both engines. This is the usual result of closing a menu and removing its trigger row. It is not an error. A keyboard user has to Tab to reach the toast.

## Round 1 should-fixes: all fixed

| # | Check | Chromium | WebKit |
|---|---|---|---|
| 1 | Focus steal: Send, Cmd+K within 200 ms, type "friday" | focus stays in `#pal-in`, value "friday" | same |
| 1b | Same, search opened by click while sending | focus stays in `#pal-in` | same |
| 2 | Send double click | Send is `disabled` with `aria-busy=true` while sending; a forced second click does nothing; one send, then `.brief--sent` | same |
| 3 | Deleted attachment | 0 chips, button reads "Attach from the Warehouse", dialog "None picked", 0 ticked | same |
| 4 | Seen across tabs | after leaving home, `localStorage wh-next` is `seen`; a new tab in the same context shows the strip, no card | same |
| 5 | 16px selects on touch | 390 px touch emulation: no input or select under 16px in any step, including `shopos:5` and `review:4`. The rule is `css/app.css:1370` | same |

For finding 4, a missing key shows the full card (`js/app.js:127`, `=== 'seen' ? 'strip' : 'open'`). `wh-next='new'` shows the card. This matches the "first visit sees the card" intent, but the QC brief says that without the key home shows the strip. Setup writes `new` (`:1774`), so only a browser that never ran setup is affected.

## Flows catalogue (82 steps, 9 flows)

- **WebKit, 1440 and 390:** 0 page errors, 0 console errors.
- **Chromium, 1440 (8) and 390 (12):** the only entries are `ERR_CONNECTION_RESET` on `js/*.js` and `css/*.css` requests, plus the matching "Failed to load resource" lines. They come from the single Python dev server, because I ran four browser sessions at once. They are not app errors. The app's loader retries. The flows then ran normally, with every step reaching its route. The same noise showed in round 1.
- **Phones, 390:** `scrollWidth` equals `innerWidth` on every step, with no off-screen elements and no inputs under 16px, in both engines.
- **Tap targets under 44px** (the same list as round 1 finding 9, still open and unchanged, nice to have): top-bar Search 92×36, search "Close esc" 88×32, "Clear the search" 132×32, Sort 32×32, inline strip links 22 tall (exempt as inline text).

## Spot checks for regressions: passed

- **Undo toast:** a Skills row deleted from the ⋯ menu shows a toast with "Undo" (`data-act="toast-action"`). Clicking it restores the row (rows 6, 5, 6). Same in both engines, no errors.
- **Typing while something re-renders:** I typed 18 characters at 120 ms into the brief's "what do you need" field. The full text survived, focus stayed in `#in-bneed`, and the cursor did not jump (both engines, `x.mjs`). The brief send timer no longer takes focus from the search dialog (see check 1).
- **Settings tabs:** People, Warehouse, Apps and Account all switch, with one tab selected at a time and the hash following (`#/settings/people`, `#/settings/warehouse`). No console errors. See finding 1 for the arrow keys.
- **Seen state:** `wh-next` in localStorage works across tabs. The card shows for `new`, and the strip for `seen`.
