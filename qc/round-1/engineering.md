# QC round 1: Engineering

**Verdict.** The code is solid. There are no console errors or page errors in Chromium or WebKit across all 82 Flows steps. Nothing overflows on phones. Search is fast, and the keyboard model works. There are no blockers. I found five state bugs worth fixing, all small: the brief steals focus from an open dialog; Send can be pressed again while sending; an attached file that was deleted stays in the brief; "seen" is forgotten every session; and the routine selects make iOS zoom in.

Scope: commit d283a68. The live server moved on to 462bcb8 at 17:03 while I was testing. So I ran the Flows catalogue again on a clean `git archive d283a68` copy (served on :4318), and got the same results. All file:line references are for d283a68. I checked the current tree with grep: every finding below is still open there. Scripts and screenshots are in `/private/tmp/claude-502/s/463271098365/scratchpad/qc/engineering/r1/`, with `d283/` holding the pinned re-run.

## Findings

1. **Should fix: the brief's send timer moves focus behind an open dialog.** Where: `js/app.js:1866` (`T.brief` callback runs `$('#brief-h').focus()` unconditionally).
   - What: press Send, then open search (Cmd+K or click) and type within 1.2 s. When the send finishes, focus jumps to the brief heading behind the `aria-modal` search. The rest of the typing is lost.
   - Evidence: I typed "friday" and the search kept "fri"; `activeElement` was `#brief-h`, in both engines. `edge.mjs` result 1 and 1b; screenshot `shots/chromium-edge-focus-steal.png`.
   - Fix: focus the heading only if `!S.ui.modal && route().name === 'home'` and focus is on the body or inside `.brief`.

2. **Should fix: Send stays enabled while sending.** Where: `js/app.js:802`. `btn(..., { loading: busy })` adds `aria-busy` but not `disabled` (`btn()` at `:87`).
   - What: a second click runs `brief-send` again and restarts the 1.2 s timer. With a real backend, that would send the brief twice.
   - Evidence: `paths.mjs` "Send button is disabled while sending" fails in both engines.
   - Fix: pass `disabled: busy` for Send, or have `btn()` disable when `loading` is set.

3. **Should fix: a deleted attachment stays in the brief.** Where: `js/app.js:795` (chips skip missing files), `:801` (label uses `b.files.length`) and `:1854` (`attSel` is copied with the stale id).
   - What: attach `brand-guidelines.pdf`, delete it from Brand kit, then go home. No chip shows, but the button says "Attach more" and the dialog says "1 file picked" with nothing ticked. Send would include the deleted id.
   - Evidence: `edge.mjs` result 2 `{"chips":0,"attachLabel":"Attach more","dialogCount":"1 file picked","checked":0}`, in both engines.
   - Fix: in `briefBox()` and `brief-attach`, use `b.files = b.files.filter(fileById)`, or remove the id inside `trashFile()`.

4. **Should fix: "seen" lasts one session, and a missing key means the full card.** Where: `js/app.js:126` (`store.get('wh-next') === 'seen' ? 'strip' : 'open'`), with `store` being sessionStorage.
   - What: with no `wh-next` key, home shows the full card, not the strip. The QC brief assumed the opposite. Every new tab or session therefore shows "Your Warehouse is set up" again, even years after set-up. Within a session it works: the card folds after leaving home, stays a strip after reload, and Show more and Hide work, with focus moving correctly.
   - Evidence: `paths.mjs` "no wh-next key: home shows: the full card".
   - Fix: open the card only when the key is `'new'` (`=== 'new' ? 'open' : 'strip'`), or keep `wh-next` in localStorage like `wh-theme`.

5. **Should fix: the routine "Runs" and "At" selects are 14px, so iOS zooms in.** Where: the edit dialog, `js/app.js:1289`/`:1293` (`#in-seday`, `#in-seh`). The coarse-pointer 16px rules (`css/app.css:94`, `:653`, `:1040`) cover inputs and textareas but not `.ds-select select`.
   - Evidence: the layout probe flags `select#in-seday 14px` and `select#in-seh 14px` at 390×844 and 360×740 in both engines (flow `shopos:5`). The older `#in-rapp` has the same problem.
   - Fix: `@media (pointer:coarse){.ds-select select{font-size:16px}}`.

6. **Nice to have: empty ShopOS folders still claim they're "ready".** Where: `js/app.js:778` and `:783`.
   - What: with Skills, Routines and Workflows emptied, the card says "0 skills ready" and the strip says "ShopOS set up 0 skills, 0 routines and 0 workflows."
   - Evidence: `empty.mjs` output.
   - Fix: when a folder has no items, say "No skills yet" and leave it out of the strip sentence.

7. **Nice to have: Cmd+K over another dialog throws away its input.** Where: `js/app.js:2027`.
   - What: in "Add a skill" I typed a name and pressed Cmd+K. Search replaced the dialog, and after Escape the name was gone.
   - Fix: ignore Cmd+K when `S.ui.modal && S.ui.modal !== 'search'`.

8. **Nice to have: the shelves jump 60px when the brief turns to "Sent".** Where: home, 1.2 s after Send with no further input. The brief box shrinks from 216px to 156px, and `.shelves` moves from top 628 to 568, the same in both engines (`heights.mjs`).
   - The Layout Instability API reports CLS 0 here, but only because `paint()` replaces `#app` wholesale, which hides shifts from it. The jump is real.
   - Fix: give `.brief--sent` the form's min-height, or fade it in place.

9. **Nice to have: new controls under 44px on phones** (390 and 360, measured). These are:
   - ⋯ row buttons in the ShopOS tables: 32×32.
   - The attachment ✕: 32×32.
   - The dashboard row "Open" (sm): 81×32.
   - The search "Close esc": 88×32 and "Clear the search": 132×32.
   - The top-bar Search: 92×36.
   - The routine selects: 36 tall.
   - Inline links in the strip: 22 tall. These are inline text, so they're exempt from WCAG 2.5.8.

   The design system's buttons (Send, Attach, Show more, Open your dashboard) are 40px everywhere, a choice made before this round. The full list is in `out-flows-chromium-m390.txt`.

10. **Nice to have: leftover CSS from Needs attention.** These classes have no users in the JS any more:
    - `.prop__from`, `.prop__acts` and `.prop .doc p` (`css/app.css:941-944`, `:995-996`).
    - `.navmenu` (`:1032`).
    - `.pal__tags` (`:679`).
    - `.crow .ds-avatar` (`:934`).

    The JS and data are clean: no `props`, `changes`, `PROPOSALS`, `CHANGES` or `/attention` references remain, and `#/attention` redirects to `/` through `guard()`.

## What passed

- **Console:** all 82 steps of all 9 flows, at 1440×900, 390×844 and 360×740, in Chromium and WebKit (Version/27.2): no page errors and no app console errors or warnings.
  - The only lines were `ERR_CONNECTION_RESET` on random images from the single Python dev server under load. The app's retry (`app.js:1992`) loaded them.
  - The real user paths in both engines (`paths.mjs`, 60 checks) were also clean: home, each folder, opening and closing items with arrows and Escape, add/edit/delete, Undo, the brief end to end, and search.
- **State:**
  - Brief: text, studio and attachments survive navigating away and back. Cancel and Escape in the attach dialog leave the brief's files alone. Reopening the dialog starts from what is attached. A pick made under a filter is kept.
  - Navigating away mid-send: no errors, and home shows "Brief sent to KTLG" on return. `at()` clears `T.brief`.
  - ShopOS items: duplicate names are refused; numbering is stripped from steps; edit + Undo restores the name and "Updated"; delete + Undo restores the row.
  - Dashboards: after deleting the main dashboard, "Open your dashboard" falls back to the next one ("Meta ads"). With no dashboards, "Add your dashboard" goes to the empty Dashboards folder and the pill is hidden. ShopOS items go to `S.trash` with `file`, so `restore` would work, but the Trash route is still off.
- **Mobile:** `scrollWidth` equals `innerWidth` on every step at 390 and 360 in both engines, and no element sits off-screen. The brief inputs and select are 16px and the search input is 17px.
- **Safari (WebKit):**
  - Layout: the brief's container query, `.next` grid, the routines table columns at 1440/1024/390, and the geometry of every new control match Chromium to the pixel (`out-safari.json`).
  - Styling and behaviour: `accent-color` applies to the checkboxes; the sticky top bar stays at 0; `overscroll-behavior: contain` is on the search list and the attach list.
  - Not tested: no `<dialog>` or popover is used, so there is nothing engine-specific in that area.
- **Search speed** (115 files, 11 folders; keydown to the frame after paint, median of 9 runs of the last keystroke):

  | Query | Chromium | Chromium, CPU ×4 | WebKit |
  |---|---|---|---|
  | "e" (77 rows) | 12.6 ms | 26 ms | 28 ms |
  | "friday" | 2.5 ms | 7.1 ms | 10 ms |
  | "olio" | 5.3 ms | 6.3 ms | 5 ms |
  | No results | 8.2 ms | 4.3 ms | 6 ms |

  The worst single keystroke was 50 ms (×4 CPU). ArrowDown in the 77-row list takes 15–26 ms median.
- **Search keyboard:** Cmd+K, Ctrl+K and `/` open search. Escape closes it. Arrows wrap in both directions. `aria-activedescendant` equals the `.is-on` and `aria-selected` row. Enter and click open the result. The active row stays in view over 60 ArrowDowns, and when it wraps to the last row. The no-results state drops `aria-activedescendant`, and Clear the search returns the folder list with focus in the input.
- **Home performance:** no long tasks on load (card or strip) or through the brief and card interactions. CLS 0 (see finding 8 for the one visual jump the API can't see).
