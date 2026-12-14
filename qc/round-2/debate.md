# Round 2: the agreed fix list

Inputs: `design.md`, `accessibility.md` and `engineering.md`. All three pass: none found a blocker or a should-fix that is still open. Every round 1 fix was re-checked and holds, in Chromium and WebKit, on desktop and phones.

| # | Fix | From | Status |
|---|---|---|---|
| 1 | On a 390px phone, the ShopOS shelf labels clipped ("Jobs done you…"). Fix: on phones, the tag sits above its line. | Design (should fix) | Done |
| 2 | The empty-folder text repeated the folder header word for word. Fix: it now says only "Add a skill to start." | Design | Done |
| 3 | Escape or Tab from a table's ⋯ menu put focus on the row, not on the ⋯ button. Fix: a menu item is never a focus target after a repaint, so focus goes back to the menu's button. | Accessibility | Done |
| 4 | Attaching or removing a file in the brief wasn't announced. Fix: the live region now says "2 files attached" or "Removed brand-guidelines.pdf". | Accessibility | Done |

## Not done, and why

- **No `wh-next` key shows the full card** (Engineering). This is intended: someone who has never seen the card sees it once, then the strip from then on.
- **Settings tabs don't move with the arrow keys** (Engineering). This is the existing tab pattern, used the same way everywhere in the app, and is outside this round.
- **Focus drops to the page after Delete from a ⋯ menu** (Engineering). The row is gone. Undo in the toast still works. Left for a later round.
- **Some secondary controls are under 44px on phones** (Engineering). These are the top-bar Search, "Close esc" and Sort, which match the rest of the app. The main actions are 44px or more.
- **The Rules header sits about 3px higher than the ShopOS folder headers** (Design). This is cosmetic; it comes from the Rules tabs.
