# Round 1: the agreed fix list

Inputs: `design.md`, `accessibility.md` and `engineering.md`. Ranked by harm to Sai first: someone who reads with difficulty and may use the keyboard and zoom. Where the reviewers disagreed, the note says how it was settled.

| # | Fix | From | Status |
|---|---|---|---|
| 1 | Focus is lost after a repaint, a dialog closing, the panel opening or closing, and a page change. Fixes: `paint()` restores focus by id, or by `data-act` plus `data-id`; a dialog or the panel gives focus back to what opened it; a new page focuses its heading; a file opening focuses its name in the panel; a failed save focuses the first field with an error. | Accessibility (blocker) | Done |
| 2 | The ⋯ menus can't be used by keyboard. Fixes: an opening menu focuses its first item; ArrowUp, ArrowDown, Home and End move through it; Escape and Tab close it and return focus to its button. This covers every menu in the app, old ones included. | Accessibility (blocker) | Done |
| 3 | Dialogs don't keep focus inside, though they're marked `aria-modal`. Fix: Tab and Shift+Tab wrap within `#modal`. | Accessibility | Done |
| 4 | At 200% zoom and on phones, the ShopOS tables hide the columns that were asked for. Fix: under 820px each row shows its columns as labelled lines under the name, such as "Runs: Every Monday at 09:00". Workflows show their steps, and names wrap instead of being cut off. | Accessibility, Design (Routines on mobile, Workflows on mobile) | Done |
| 5 | Placeholder text is 3.68:1. Fix: `--text-placeholder: var(--text-tertiary)` in `css/linear.css`, giving 5.03:1 across the app. | Accessibility | Done |
| 6 | The search count and the "N files picked" count are announced unreliably, because their live regions were rebuilt on every change. Fix: one persistent polite live region, updated 450 ms after the last change. | Accessibility | Done |
| 7 | The brief box is as heavy as the card beside it, and there are two black buttons side by side. Fix: a lighter surface (a faint fill and a 1px line, no shadow), an 18px heading, and Send as a secondary button. "Open your dashboard" is now the only filled button. | Design | Done |
| 8 | The ShopOS tag is a one-off: 11px on the shelf, with its own radius. Fix: it is now the design system's `ds-badge` in ink, 12px, everywhere it appears. | Design, Accessibility | Done |
| 9 | Too much ShopOS copy: "ShopOS Set up for you by ShopOS" in the header, and "Set up for you" under every shelf label, which clipped at 200%. Fix: the header now reads ShopOS tag plus "Set up for you". The shelf labels read ShopOS tag plus a short line: Jobs done your way, Jobs on a schedule, Your numbers, Plans in steps. | Design, Accessibility | Done |
| 10 | The Dashboards "Where" header doesn't line up with its values, because the `auto` column is sized separately in each row. Fix: the column is a fixed 104px, and the column header now says "Open" instead of being empty. | Design, Accessibility | Done |
| 11 | A second type size: the new tables used 16px names and the Rules table 14px. Fix: every table now uses 16px names in 64px rows. Design suggested raising Rules to match, since it suits Sai better. | Design | Done |
| 12 | In Workflows, "and 2 more" wrapped alone onto a second line. Fix: the steps are one line ("6 steps: Set up the Warehouse, Connect …"), cut off with an ellipsis. Every step is still in the text for screen readers, and the panel lists them all. | Design | Done |
| 13 | Two green ticks after sending. Fix: the sent state has no tick; it keeps its heading and "Write another brief". | Design | Done |
| 14 | The empty Skills folder still says ShopOS set skills up. Fix: the empty state now gives the folder's own line plus "Add a skill to start." | Design | Done |
| 15 | With no results, search said its list was open. Fix: `aria-expanded` is false when there is no list. | Accessibility | Done |
| 16 | The sent brief pulled focus behind an open search when search was opened within 1.2 s of Send, so typing was lost. Fix: the "Brief sent" heading takes focus only if focus is still in the brief or nowhere, and no dialog is open. | Engineering | Done |
| 17 | Send could be pressed again while sending. Fix: disabled while sending. | Engineering | Done |
| 18 | A file deleted after it was attached stayed in the brief ("Attach more", "1 file picked"). Fix: deleted files drop out of the brief. | Engineering | Done |
| 19 | "Seen" for the next-step card was lost in every new tab. Fix: it is kept in localStorage, like the theme. | Engineering | Done |
| 20 | The routine dialog's selects were 14px, so iOS zoomed in. Fix: selects are 16px on touch screens. | Engineering | Done |
| 21 | With an empty folder, the card said "0 skills ready". Fix: it now says "None yet", and the strip says "no skills". Also, Cmd+K inside another dialog no longer throws away what was typed there. | Engineering | Done |
| 22 | Leftover CSS from Needs attention and proposals. Fix: removed in the simplify pass. | Engineering, Simplify | Done |

## Not done, and why

- **"Check your dashboard" next to "Open your dashboard".** The pill is the asked-for pointer that replaces Needs attention, and it stays when the card is folded or hidden. Kept.
- **The ShopOS panel layout differs from the file panel.** It has no picture to lead with, so it leads with the kind and the name. Kept. Delete now sits alone on the last row, below the main actions.
- **The attach dialog's picked count with the picked file out of view.** Minor; the count is now announced.
- **Shelves move about 60px when the brief turns to "Sent"** (Engineering). The sent state is shorter; it is a one-time move after the user's own action. Kept.
- **Some new controls are under 44px on phones** (Engineering). Most are 32px secondary controls (the chip remove buttons, the ⋯ buttons, as elsewhere in the app). Every main action is 44px or more. Kept, in line with the rest of the app.
- **12px table headers and 8px cover captions.** Table headers match every other table in the app; the cover captions are decoration (the sleeve's own label carries the text).
