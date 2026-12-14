# Warehouse

A clickable prototype of the Warehouse, rebuilt as the simplest version that still feels good to use.
Plain HTML, CSS and JS, no build step, on the ShopOS Studio design system
(`.claude/skills/shopos-design-system`), with Linear's light and dark colours on top.

The Warehouse is a service ShopOS sets up for a brand: you sign in with the email ShopOS gave you,
we read the brand's site and socials, and everything we find is filed into six folders that
Claude and ChatGPT can read. That is the whole product.

## Run it

Serve this folder with any static server and open it, for example:

```bash
python3 -m http.server 4317
```

## The screens

| Screen | What happens | Address |
|---|---|---|
| Sign in | One block: work email for an emailed six-digit code (000000 shows the wrong-code state), or Google. No sign-up, no asking for access. Behind it, a wall of dots with two of the folders' objects as large, quiet mosaics | `#/signin` |
| Set-up 1: the brand | The brand's name, then "What should we read?": one row per source (website, Instagram, YouTube, Meta ad library), with no subtext | `#/setup/brand` |
| Set-up 2: the read | Each source is read in turn on one quiet line (no progress strip: each line says how it is going), sleeves drop into their places on a small shelf, and the two objects in the background change with the source being read and fill in cell by cell. A source can fail: Skip, or Try again (the filled button, on the right) | `#/setup/read` |
| Set-up 3: connect | Line tabs for Claude and ChatGPT, three steps, then a connection check. Can be skipped | `#/setup/connect` |
| Overview | A centred greeting, a large search field and four pills under it: add files, paste a link, read the brand again, and **Check your dashboard** (the brand's own dashboard). Connecting Claude and ChatGPT is in the top bar. The search field opens search (also `/` or Cmd/Ctrl+K): one search across every folder and file, results grouped by folder, the chosen one's details on the right. At the bottom right, a small yellow **Sloosh** button with two eyes (they follow the pointer; on hover it says Sloosh) opens the **ShopOS panel** at the side, the way a file opens (a sheet on a phone). It has three tabs: **New brief**, **Tickets** (every brief sent, newest first, with its status) and **Set up for you** ("Your Warehouse is set up", links to Skills, Routines and Workflows, and Open your dashboard). A dot on the button and the tab says Set up for you has not been seen yet. The wall behind is Shopify Editions' grey, lit around the shelves, with each shelf's shadow on it. Then the wall: the brand's seven folders as sleeves leaning on two shelves, with **Customer reviews and Competitors as one card, Reviews and competitors**, and last a **Toolkit** card for what ShopOS set up. A card that holds more than one folder opens one page with a tab for each (Toolkit: Skills, Routines, Dashboards, Workflows). A sleeve under the pointer stands up, lifts and shows Open | `#/` |
| A folder | Its files as tiles. No filters in view: a folder with more than ten files gets one filter icon that holds the sort. Each tile has a "more" button with everything you can do to that file. Brand kit has tabs: Files, Colours, Type, Logo. An empty folder shows a glitter of cells | `#/f/images` |
| A file | Opens in a panel docked on the right: preview or text, details, and four labelled actions | `#/f/images/f14` |
| A ShopOS folder | Skills, Routines, Dashboards or Workflows: a table with the columns its kind needs, a panel per item, Add and Edit in a dialog, and an empty state | `#/f/routines` |
| ~~What the AI sees~~ (switched off) | Now and History | `#/ai/now` |
| ~~Trash~~ (switched off) | Restore anything deleted or rejected | `#/trash` |
| Settings | Opened from the account menu. Four tabs: People (invite by email as "Can edit" or "Can view", change a role, remove someone, resend or cancel an invite), Warehouse (brand name, Warehouse ID, what was read, read again, delete), Apps (connect or disconnect Claude and ChatGPT), Account (your name, email, light/dark/system, sign out) | `#/settings/people` |

What you can do with a file, from its tile's menu or the panel: open it, download it (a link opens
its site), copy its link, rename it, move it to another folder, delete it. Rename, move and delete
can be undone from the toast.

Dropping files anywhere on the overview files them by type (pictures and clips to Media,
documents to Rules). Dropping them on a folder adds them there. Moodboards holds only moodboards:
dropping pictures on it starts a new moodboard with them.

## States and motion

Every state is reachable from the **Flows** button, bottom left (a reviewer's tool, not product UI):
loading, arriving, empty, failed, uploading, nothing found, and so on. Hover a flow to see its
states; Alt + arrow keys step through one.

- The overview opens with a pixel picture that builds cell by cell, then the shelves draw in and the sleeves drop onto them. The shelf follows Shopify Editions: sleeves lean back about 11 degrees and share one vanishing point.
- Opening a folder moves the sleeve itself into the page header (View Transitions API, where supported).
- A folder shows skeleton tiles the first time it is opened in a session, then its files rise in.
- Buttons that wait show the cells loader (never a spinner) and their words shimmer; copy buttons turn into a tick; counts bump when files are filed.
- Each entrance plays once. With "reduce motion" on, nothing moves.

## Colours and pictures

- **Colours** follow Linear (linear.app) in light and dark: `css/linear.css` re-points the design
  system's colour tokens and nothing else. Greys behind the page are one step darker than Linear's so
  white pages and fields stand out. The main button and focus ring stay ink; Linear's purple is not used.
- **Fields** have a visible edge, a 44px control with 16px text, a label in full ink, and the hint or
  error directly under the control. Sign-in and set-up sit on one white card over the grey frame.
- **Logos** of the services Warehouse reads from or connects to (Google, Instagram, YouTube, Meta, Claude,
  ChatGPT) are inline SVGs in `MARK` at the top of `js/app.js`, used on sign-in and in set-up. Meta's and
  OpenAI's shapes come from Simple Icons 16.40.0 (CC0).
- **Sleeves** are all built one way: the folder's object as a mosaic of memory cells, drawn only in
  Airbnb's brand colours (`WH.INK` in `js/data.js`). Each cell takes the colour its part of the photo is
  closest to. The grids are in `js/covers.js`, made from the photos `assets/olio/cover-*.jpg` by
  `python3 scripts/build-covers.py` (needs Pillow). Brand kit's object, three swatch cards, is drawn in
  that script instead of coming from a photo.
- **The background of sign-in and set-up** (`js/backdrop.js`) is a wall of dots over the whole page, with
  registration crosses. One or two of the folders' objects stand on it as large, quiet mosaics, and each
  step shows different ones: the old ones dissolve and the new ones fill in from the bottom up. Before
  the brand is read they are outlines of dots. Dots and cells move away from the pointer. The objects
  keep clear of the card: one each side when there is room, one above it in a narrow window, and none
  when the card fills the page.
- **Icons answer the pointer**: when a button or link is hovered, its icon's lines draw themselves again
  and it makes its small move (the design system's motion families, played once). The rules are at the
  end of `css/app.css`; an icon the set lacks goes in `MORE` at the top of `js/app.js`, built the same way.
- **Fields**: focus thickens the border and turns it to ink, with no second ring. An error turns the
  border red and puts red text under the field; nothing is filled.
- **Corners** come in three clear steps, set at the end of `css/linear.css`: controls 9 to 12px, cards and
  menus 18px, the sign-in and set-up cards 26px. Small fills and thumbnails are two pixels rounder too.
- **Loading** is never a spinner or a bar here: `cells()` in `js/app.js` draws a small grid whose cells
  come and go at random, and the read's progress is a strip of the same cells.
- **Cards** on sign-in and set-up have no edge line and a light shadow (`--shadow-card`). The set-up card
  is the same height on all three steps, with its buttons at the bottom.
- **Dividers** run edge to edge: a divided list reaches through its container's padding (`--pad`).
- **Buttons**: the main action is always the rightmost. Dialogs have no icon block on top.
- **No status dots.** A connected app gets a small tick on its tab.
- **Search** is an icon in the top bar (also `/` or Cmd/Ctrl+K) that opens the search pop-up.
- **Menus** use `--shadow-pop` (in `css/linear.css`), a deeper shadow than cards, so they read as higher.
- **Pictures** are of one demo brand, Olio Pizza, made with Sloosh (dev) and saved in `assets/olio/`:
  24 photos (`img-*`), 8 video stills (`vid-*`), 12 ads (`ad-*`) and 4 competitor posts (`comp-*`),
  800px JPEGs, with 400px copies in `assets/olio/s/` for grids. A file's picture is named after the file.
  The 8 `cover-*` photos are no longer shown as they are: they are the source of the sleeves' dot grids.
  The logo and the PDF covers are set in HTML in Fraunces, standing in for the brand's Recoleta.
- **Sign-in and set-up have no card.** The block sits on the wall and belongs to its grid: `js/backdrop.js`
  sizes it in whole squares (from 560px up) and puts a plus on each corner; the outline in `css/app.css`
  runs from plus to plus. Wall colours are tokens in `css/linear.css` (`--wall-dot`, `--wall-cross`,
  `--wall-ghost`); dark uses quieter dots and a paler ink set (`WH.INK_DARK`).
- **Something working** is always the cells loader (`cells()`): in a button, on a tile, in a toast, over a
  folder that is loading. No spinners, bars or skeletons.
- **The side panel** is a transition driven by `body.panel-open`; its pace and curves are `--panel-in` and
  `--panel-out`, which the page, the top bar and the tiles' glide (`glide()` in `js/app.js`) share.
- **Breakpoints:** the side panel becomes a bottom sheet at 820px; the phone layout starts at 640px.

## Folders

Eleven. Seven are the brand's own: Brand kit, Media (images, videos and voice, with a tab each), Ads, Competitors, Customer reviews, Moodboards
(boards and references) and Rules (rules and notes, shown as a table: rule, applies to, version, status). Competitors takes competitors only: Add a competitor asks for a name, a website and an optional Instagram, and dropping files there opens that dialog. A folder with nothing in it shows no README. The folder ids stay as they were (`images`,
`inspiration`, `playbook`) so links and covers keep working; only the names changed. The home page sits in the
same panel as a folder, under the same top bar.

Four are **set up by ShopOS**: Skills (name, what it does, last updated), Routines (name, when it runs, last run, next run),
Dashboards (name, what it tracks, where it lives, Open) and Workflows (name and steps). Their sleeves are ink with a
white mosaic, and they carry a black **ShopOS** tag wherever they appear (label, folder header, panel, search, README).
They can be edited and added to; an item someone adds says "Added by you".

- Every folder opens with its **README** (a pinned row above the files): what goes in it and how Claude and
  ChatGPT use it. It opens in the drawer like any file, and can't be moved or deleted.
- A folder is either read by the AI or **Search only** (people can search it, the AI doesn't load it). Competitors
  starts as search only. The switch sits under the folder's name.
- **Customer reviews** is processed: the AI reads each new review and tags it (feeling, issue, needs a reply). Its
  Processing tab shows the state (On or Paused), the last 24 hours, the instructions and tags, the daily report,
  spend and changes. A review it couldn't read says why, with Try again.

## What came from the Brand prototype

The "Brand + Warehouse in ShopOS" prototype is the floor: what it has, this has, in this design.

| There | Here |
|---|---|
| Home: needs attention, recent changes | Removed on 2026-12-14. Approvals live in the brand's dashboard: a **Check your dashboard** pill on the overview and a link wherever something waits |
| Brand kit: identity, colours, fonts, characters, poses, backgrounds, scrape again | Brand kit tabs: Files, Identity, Colours, Type, Logo, Characters, Poses, Backgrounds; "Read the brand again" |
| Rules and Notes: status, versions, drafts, applies to | Rules tabs Rules, Notes (Voice moved to Media). A rule shows its version and what it applies to (whole brand or a folder, changeable in the drawer). A draft says which version Claude and ChatGPT still read, with Check your dashboard |
| References: waiting or approved, roles, rights | Good and bad example badges; pictures added via Claude say "Not in use yet", with Check your dashboard; a licensed photo is marked "No AI use" |
| What the AI sees: now and history | `#/ai/now`: what it reads in order (full text or listed), what it skips and why, the text budget, a scope (whole brand or one folder) and the exact input. `#/ai/history`: each run, and a run's snapshot and items |
| Warehouse: README files, search-only folders, processed folders | READMEs, Search only, Customer reviews (above) |
| Trash | `#/trash`: filter by kind, Restore. Rejecting or deleting sends things here |
| Connect your AI: five apps, my connections, what your AI can do, daily limit | Connect has Claude, ChatGPT, Claude Code, Cursor and Codex. Settings › Apps lists them with Disconnect, what a connected app can do, and the daily limit |
| Members and roles | Settings › People |

On a phone the pages sit in one menu (the button left of search). Sheets, dialogs, search and toasts stop above
the prototype's Flows bar, so it never covers a button.

## Files

| File | What it holds |
|---|---|
| `js/data.js` | The demo brand, the eleven folders, their files and READMEs, the ShopOS studios, AI runs and the Trash |
| `js/covers.js` | The mosaic grid for each sleeve, generated by `scripts/build-covers.py` (needs Pillow) |
| `js/backdrop.js` | The background of sign-in and set-up, drawn on a canvas from the same grids |
| `js/app.js` | Routes, the screens, the live read, adding files, and the `FLOWS` catalogue |
| `css/app.css` | Layout, fields, sleeves, thumbnails and motion. Tokens only; brand colours appear only inside pictures |
| `css/linear.css` | Linear's colours, as overrides of the design system's colour tokens |
| `css/tokens.css`, `css/components.css` | The design system. Do not edit here |
| `assets/olio/` | The demo brand's pictures |
| `js/icons.js` | Lucide icons, generated by `scripts/build-icons.mjs` |
| `v1/` | The earlier, larger prototype (nine shelves, make loop, learnings), kept for reference |

The button in the top bar switches between light and dark in one click.

## Later

Switched off on 2026-12-13 until the folders are signed off: **What the AI sees** and **Trash**. (Needs attention and
proposals were removed on 2026-12-14.) Their views, routes and flow steps are still in `js/app.js`, commented with `LATER`; search for it to
bring them back. Deleting a file still offers Undo.

## Round of 2026-12-13 (late)

- Light is the default for anyone who opens the link (`?theme=dark` or the account menu switches; a choice is remembered per browser).
- No outline on the panels in either theme; they sit 8px in from the sides and the bottom.
- (Replaced below) README cards per folder.
- Rules: **Add a rule** (name, the rule, applies to) instead of Add files.
- Phone: menus open as sheets from the bottom over a dimmed page; the Flows control floats over everything in the page's opposite colours and pushes nothing up.
- One README for the whole Warehouse (2026-12-13): a **README** button in the top bar on every page opens it, with the Warehouse's plugin link (`https://mcp.shopos.ai/warehouse/<warehouse id>`) to share and a section per folder. Folders no longer carry their own README.

## Round of 2026-12-14 (branch `updates`)

- **README** is one dialog: the folders as a tree on the left (one folder open at a time; its chevron opens and closes it), the picked folder's README and its files on the right. On a phone the tree is one scrolling row.
- **Onboarding** has an Import step between reading and connecting: AI assistants (copy a prompt, paste the answer back; ChatGPT, Claude, Muse, Instinct or another), Google Drive and Gmail, Notion, Figma, and files from the computer. The same list is in Settings › Warehouse.
- **Connect** and **Import** dialogs share one width and step spacing.
- **Brand kit** always has the website, in its own **Website** tab beside Identity: a scroll recording (`assets/olio/site-recording.mp4`), the phone screenshot beside it, and a screenshot of each page under them (`assets/olio/site-*.jpg`), because Claude works well from video and screenshots. It also has a `DESIGN.md` in [Google's DESIGN.md format](https://github.com/google-labs-code/design.md): tokens in YAML front matter, then the prose sections in the spec's order. Olio's site is a mock made from Olio's own pictures, recorded with headless Chrome and ffmpeg.

## Round of 2026-12-14 (check-in with Sai)

- **Four folders set up by ShopOS**: Skills, Routines, Dashboards and Workflows, on their own shelf, with an ink cover and a ShopOS tag. Each has a table, a panel, Add and Edit, and an empty state. Mock data is Olio Pizza's.
- **Seven cards on the wall**: Customer reviews and Competitors share one card, **Reviews and competitors** (both are read in from outside the brand), and the four ShopOS folders are one card, **Toolkit**, with no ShopOS tag. Each opens one page with a tab per folder.
- **The ShopOS panel** (later the same day; then the button became Sloosh's eyes, and the four ShopOS folders became one card with tabs): the next-step card and the brief box left the overview, and so did the Connect pill under the search. A **Brief a studio** button at the bottom right opens a side panel with three tabs:
  - **New brief**: what you need in one line, a studio, more detail if you like, optional files from the Warehouse, and **Send the brief**, fixed at the bottom of the panel.
  - **Tickets**: every brief sent, newest first, with the studio, when, how many files and its status (Sent or Replied). A brief just sent lands here with a note saying who replies and how.
  - **Set up for you**: the Warehouse is set up, links to the skills, routines and workflows, and **Open your dashboard**. A dot marks it until it has been seen.
  - Mocked: nothing is sent, the two older tickets are made up, and tickets are not kept after a reload.
- **Needs attention is gone**, with proposals and the "to review" states. Drafts and pictures not in use yet point to **Check your dashboard**.
- **Search**: one search across every folder and file, the ShopOS folders included. Results are grouped by folder with the file's name and type. Cmd/Ctrl+K opens it, the arrows move, Enter opens. Nothing typed lists the folders; no match says so, with Clear the search.
- Mocked: opening a dashboard shows a toast instead of leaving the page; the studio send is a short timer; the studios are a fixed copy of the list on shopos.ai.
- QC notes from the design, accessibility and engineering reviews are in `qc/`.
