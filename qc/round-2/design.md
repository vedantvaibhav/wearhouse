# Round 2: Design review (commit 462bcb8, Chromium 1440x900 and 390x844)

Screenshots: /private/tmp/claude-502/s/463271098365/scratchpad/qc/design/r2/

## Verdict
All design fixes from round 1 landed and look right. One new should-fix: on phones the shelf labels on the ShopOS shelf still clip ("Jobs done you", "Jobs on a sche"). One nice-to-have on the empty-folder copy. The four folders read as ShopOS-made, and the next step after setup is obvious.

## Fixes verified
- Brief box: lighter surface, 18px heading, Send is secondary. "Open your dashboard" is the only filled button (desktop-home.png).
- ShopOS tag is an ink pill (ds-badge) on shelf and folder header. Header reads tag plus "Set up for you".
- Dashboards: "Where" and "Open" headers align with their values on desktop (desktop-dashboards.png).
- Row sizes: Skills, Routines, Dashboards, Workflows and Rules (#/f/playbook) all 64px rows with the same name size (measured: rows 64px on desktop).
- Workflows desktop: steps on one line with an ellipsis. Phone: full steps wrap under the name.
- Phone tables: every column shows as a labelled line (Runs / Last run / Next run, Where plus Open button).
- Sent state: no second tick, heading plus "Write another brief".
- No JS errors in the run.

## Findings
1. should fix - Home on 390px, ShopOS shelf (mobile-home.png, bottom): the short lines still clip ("Jobs done you", "Jobs on a sche"). The tag takes the space so the line truncates, and the badge is the same width in every column. Fix: below ~600px let the tag sit on its own line above the short line, or drop the line on phones (the cover already names the folder).
2. nice to have - Skills empty state (#/f/skills, shopos step 10): the folder header and the empty state repeat the same sentence ("Skill files ShopOS set up for you. Claude and ChatGPT use them to do a job your way."). Fix: in the empty state give only "Add a skill to start." or "No skills yet. Add one to start."
3. nice to have - Rules folder header sits about 3px higher than the ShopOS folder headers (cover at y=120 vs 123) and has tabs; harmless but visible when flipping between folders.

## Answers
- Four folders read as ShopOS-made: yes. Dark covers on their own shelf, ink ShopOS tags and "Set up for you" make the difference clear without a second style.
- Next step after setup obvious: yes. A white card with a green tick, three linked rows and one black button; the brief box sits beside it, quieter. On phone the card comes first and the brief follows. The strip (desktop-sent.png) keeps the links and an "Open your dashboard" button.
