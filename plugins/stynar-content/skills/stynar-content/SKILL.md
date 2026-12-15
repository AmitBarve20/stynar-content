---
name: stynar-content
description: Turn one Stynar topic into a full content pack - a short video (made in code with the Lemo-Opuscar film skill), an SEO blog post, an X post or thread and a LinkedIn post - all saved in one folder. Use when the user asks to make content, a video, a post, a blog or "the next piece" for Stynar, names a Post_Calendar row ("do post #5"), or runs /stynar-content.
argument-hint: "<topic, or Post_Calendar row number like #5> [no-video] [style:<name>] | autopilot | render <date-slug>"
---

# Stynar content pack

One topic in, four pieces out, in the same voice and with the same facts:

| Piece | File | Done when |
|---|---|---|
| Video script + narration | `script.md` | steps checked against the source, ~110-130 spoken words for ~55 s |
| Videos (2 formats, with voiceover) | `video/` (film project) → `<slug>-reel.mp4` (9:16) + `<slug>-linkedin.mp4` (4:5), posters, `.srt` | style approved by the user, both render cleanly and pass the film skill's own checks |
| SEO blog post | `blog.md` | SEO block on top, FAQ, CTA, video embedded under the intro |
| X post | `x-post.md` | single post ≤ 280 characters **and** a 3-6 post thread, plus the reply that holds the link |
| LinkedIn post | `linkedin-post.md` | post text + first comment |
| Drive + links | Drive `Content/<date>-<slug>/` + a row in the sheet's `Content_Links` tab | after the user approves the videos: both videos, the blog `.md`, the LinkedIn post `.md` and the X post `.md` uploaded, all links logged |

Everything for one topic goes in `content/<YYYY-MM-DD>-<slug>/` under the current working folder (create `content/` if it isn't there). House-style examples ship with this skill in [`references/examples/`](references/examples/): the two video scripts and the blog post as `.md`, and the source of three earlier films in `references/examples/films/` (`stynar-claude/`, `stynar-demo/`, `stynar-screencast/`, each with its `TREATMENT.md`, `lines.json`, `build.sh` and poster; the rendered videos are not included). Read them as examples of the house style.

## Modes

| Mode | Started by | What changes |
|---|---|---|
| **Interactive** (default) | the user, in Claude Code | Steps 0-8 as written, with both stops for the user (style, final videos). |
| **Autopilot** | a scheduled run, `/stynar-content autopilot` | No stops and nobody to ask. Makes everything except the rendered videos, saves it to Drive and the sheet as `Ready for review`, and ends with a review summary. See [Autopilot mode](#autopilot-mode). |
| **Render** | the user on their Mac or PC, `/stynar-content render <date-slug>` | Builds and renders the two videos for a pack that autopilot made, then uploads them and fills in its links. See [Render mode](#render-mode). |

The cloud runs that autopilot uses have no headless browser, so they can't render films. That is why the videos are a separate render step on a machine with the film tools.

Read [`references/brand.md`](references/brand.md) before you write anything. It has the positioning, the hard rules and the source list.

Read [`references/storytelling-playbook.md`](references/storytelling-playbook.md) before you write the script. Every video script follows it, and the hooks of the blog, X and LinkedIn posts use it too.

## 0. Pick the topic

- **A row number** (`#5`, "post 9"): read that row from the `Post_Calendar` tab of the strategy sheet (ID in `references/brand.md`). Its *Topic*, *Hook idea*, *Audience*, *Proof or asset needed* and *Link or CTA* form the brief. Read only the Pillar, ignore the Date column.
- **A free topic**: use it as the brief. Match it to the closest Pillar so the content mix stays balanced, and say which one in one line.
- **Nothing given**: suggest the next row in the calendar that still has status `Idea` and has no unmet proof requirement. Also name one alternative. Ask which.

If the *Proof or asset needed* cell asks for something you can't check yourself (a real quote, real numbers, a co-founder's sign-off), say so before you start. Then either make a version that doesn't need it or wait for the user.

## 1. Facts first

Write a short **Facts** list at the top of `script.md`: every product claim the pieces will make, each with its source and the date you checked it (stynar.com pages and docs, the Stynar MCP tools, the context file). Anything you can't source doesn't go in any of the pieces. All four pieces use this one list, so they can never disagree.

## 2. Script

Write `script.md` the way `references/examples/Stynar_Claude_Connector_Video_Script.md` does it: purpose, audience, format, a shot table (time / on screen / voiceover / caption), the numbered narration lines for the voice and a "Checks before posting" list.

Every video comes in **two formats** with the same story, voice and music:

| Format | Size | Length | For |
|---|---|---|---|
| **Reel** | 9:16, 1080×1920 | 30-45 s | Instagram Reels, YouTube Shorts, TikTok, X |
| **LinkedIn** | 4:5, 1080×1350 | 45-60 s | LinkedIn feed (also fine on X) |

Both have an English voiceover and burned-in captions. The hook has to land in the first 3 seconds, and the last frame shows the CTA URL. The reel is the tighter cut: the same narration lines with the least essential ones dropped (mark them `reel: cut` in the narration list). Write one shot table that notes where the reel framing differs.

Build the narration with [`references/storytelling-playbook.md`](references/storytelling-playbook.md): write the last line first, then the hook, set up stakes and a specific big question, join beats with *but / therefore*, include at least one head fake, and re-hook at each section boundary. Before moving on, tick its **Script checklist** in `script.md` and fix anything that fails.

## 3. Video

Make the films with the **`lemo-opuscar` skill** (installed as a user skill in `~/.claude/skills/lemo-opuscar`; library: github.com/lemomo-ai/lemo-opuscar). The library lives at `$LIB`: the path its `scripts/setup.sh` prints on its last line, by default `~/lemo-opuscar` in the home folder on Mac, Windows and Linux. Never write a fixed user path into a film's files: use `${LIB:-$HOME/lemo-opuscar}` in shell and `os.environ.get('LIB', os.path.expanduser('~/lemo-opuscar'))` in Python. Load the skill and follow it.

### 3a. Pick the style, then stop for approval

Unless the user passed `style:`, read the library's style list (`$LIB/styles/*/style.json` and the gallery link the film skill gives) and pick for **this topic**. Don't default to the last style used: the styles should vary across the calendar. Send the user:
- **your pick + 2 alternatives**, each with: the style name and slug, one line on why it fits this topic and audience, how the brand palette sits in it (see the colour rules in `references/brand.md`), and how it handles the vertical reel frame
- the gallery link so they can look at each one
- styles used for earlier Stynar videos (`midcentury-toon` for `stynar-claude/` and `stynar-demo/`, `living-screencast` "Mascot Screencast" for `stynar-screencast/`, all in `references/examples/films/`), so they can choose to repeat one or not

Then **wait for the user to approve a style.** Make no frames, voice or music until they do. After that, follow the film skill's own approval points too (e.g. the style frame, which should show both frame sizes side by side).

### 3b. Make both films with the voiceover

Pass the film skill:
- the brief and `script.md` (story, narration and captions are decided: don't re-plan them)
- the approved style
- the **brand palette and its usage rules** from `references/brand.md`: brand green only where it carries the brand (logo, mascot, CTA, end card, Stynar UI, the one focal element), and the style's own colours everywhere else. Other colours are welcome when the style or scene needs them. Status colours carry only their meaning.
- the brand: the S logo with the circular-arrow ring, the Pip-S mascot when the style allows it, and no third-party logos
- the project folder: `content/<date>-<slug>/video/`
- **both formats**: one project, composed for each frame (re-lay out each shot for 9:16 rather than cropping the 4:5). Render the reel at `--size 1080x1920` and LinkedIn at `--size 1080x1350`. Keep the reel's captions and key UI out of the top ~250 px and bottom ~420 px, where the app overlays sit.
- **voiceover**: generate it with the film skill's TTS step (Kokoro, the `af_heart` voice used before unless the user picks another), run its ASR check, and mix to −14 LUFS. One voice recording serves both cuts.

When it renders, copy both up to the content folder as `<slug>-reel.mp4` and `<slug>-linkedin.mp4`, each with its poster (`poster-reel.jpg`, `poster-linkedin.jpg`) and its own `.srt`.

`no-video` in the arguments: skip this step and write the other pieces with a placeholder for the embed.

## 4. Blog post (SEO)

Write `blog.md` to the shape of `references/examples/Stynar_Claude_Connector_Blog_Post.md`:

1. **SEO block** at the top: title tag (≤ 60 chars, primary keyword near the start), meta description (140-155 chars), URL slug (`/blog/<short-slug>`), one primary keyword, 3-6 secondary keywords, image alt text, where the video goes.
2. One H1 with the primary keyword. Intro of 2-3 short paragraphs that states the payoff. Video embed right after it.
3. H2 sections that answer what people search ("What is…", "How to… (N steps)", "Why…"). Use numbered steps for any how-to. Bold UI labels exactly as the product shows them.
4. An **FAQ** of 5-8 real questions, each answered in 1-3 sentences. It doubles as FAQ schema.
5. A closing CTA with a link from the brief.
6. Internal links: 2-3 to existing stynar.com blog posts or docs that really exist (check them).

Aim for 900-1,500 words. Use plain language, no filler. Don't stuff keywords: the primary keyword appears in the title, the H1, the first 100 words, one H2 and the meta description, and nowhere forced.

## 5. X post

Write `x-post.md` with:
- **Single post**: ≤ 280 characters including spaces (count them and write the count), the hook on line one, the reel attached (the 9:16 cut). Put no link in the post itself: links in the main post get less reach. At most one hashtag, and none is fine.
- **Thread** (3-6 posts, each ≤ 280): post 1 = the hook + the video, then one idea per post, last post = the CTA.
- **Reply with the link**: the blog URL with a UTM (`?utm_source=x&utm_medium=social&utm_campaign=<slug>`).
- X is more casual and punchier than LinkedIn. Use short sentences and no corporate tone. Same facts.

## 6. LinkedIn post

Write `linkedin-post.md` (to go with the 4:5 LinkedIn cut, which the blog also embeds) the way the "LinkedIn post text" section in the scripts does it: the hook line, 3-6 short lines, at most 3 hashtags, no forced closing question, the link in the **first comment** with a UTM (`utm_source=linkedin`). Label the audience (buyer or builder).

## 7. Check and hand over

- Check every piece against the Facts list and the rules in `references/brand.md`. Fix anything that breaks them.
- Count the X characters again.
- Update the strategy sheet: on the topic's `Post_Calendar` row, set Status to `Drafted` and write the content folder path in Notes. Do this only for a calendar row, and only these two cells.
- Tell the user the folder, the video length, and anything that still needs a human: proof to confirm, steps to click through once before posting.

## 8. After approval: upload to Drive and log the links

Run this step only **after the user has approved the final videos** (a clear yes to the rendered cuts, not to the style frame). Drive and sheet IDs are in `references/brand.md`.

1. **Make the piece's Drive folder** (with Drive for desktop, step 3 makes it locally instead). Inside the Drive folder **Content**, create a subfolder named `<YYYY-MM-DD>-<slug>` (Drive connector `create_file`, `contentMimeType: application/vnd.google-apps.folder`, `parentId` = the Content folder ID). If one with that name already exists (check with `search_files`, `parentId = '<Content ID>' and title contains '<slug>'`), use it.
2. **Upload the blog and both social posts as .md files**: `blog.md` → `<slug>-blog.md`, `linkedin-post.md` → `<slug>-linkedin-post.md`, `x-post.md` → `<slug>-x-post.md`. With Drive for desktop, copy them into the piece's synced folder (step 3): it uploads the exact files as `text/markdown`. Without it, use `create_file` once per file with `textContent` = the full file, `contentMimeType: text/markdown`, `disableConversionToGoogleType: true`, `parentId` = the piece's folder, and check the returned `fileSize` matches the local file. Either way each must stay a `.md` file, not a Google Doc.
3. **Upload both videos** (`<slug>-reel.mp4`, `<slug>-linkedin.mp4`). They're too big to send through the connector (8-20 MB as base64), so:
   - **Google Drive for desktop** (installed, signed in as the Content folder's owner): the Content folder is at
     `~/Library/CloudStorage/GoogleDrive-amitbarvestynar@gmail.com/My Drive/Content/`. Make the piece's subfolder **there** with `mkdir` (instead of step 1's `create_file`, so there's only one folder), and copy both mp4s, both posters and the three `.md` files into it. Name them `<slug>-reel.mp4`, `<slug>-linkedin.mp4`, `poster-reel.jpg`, `poster-linkedin.jpg`, `<slug>-blog.md`, `<slug>-linkedin-post.md` and `<slug>-x-post.md`. Each synced item's Drive ID can be read locally with `xattr -p "com.google.drivefs.item-id#S" <path>`, which also gives the folder ID. Wait for sync with Monitor or a background loop (no foreground sleep): check every 15 s for up to 10 min until every file returns an ID, then confirm each one with `get_file_metadata`: the size matches the local file and `parentId` is the piece's folder. A local ID can appear before the upload finishes. If the mount is missing (`ls ~/Library/CloudStorage/`), Drive isn't running: ask the user to open Google Drive.app.
   - **No Drive for desktop:** say so. Leave the videos in the local content folder, give the user that path and the Drive folder link to drag them into, and continue once they say they've done it (then find the IDs with `search_files`). Never try to base64 a video into `create_file`.
4. **Log the row** in the sheet tab **`Content_Links`**. Append below the last row (read `Content_Links!A:A` first; rows start at 5), one row per piece:
   `Date added` (as text, `'YYYY-MM-DD`) | `Calendar #` (the Post_Calendar row, or blank) | `Pillar` | `Topic` | `Video style` (name + slug) | `Reel video (9:16)` | `LinkedIn video (4:5)` | `Blog (.md)` | `LinkedIn post (.md)` | `X post (.md)` | `Drive folder` | `Status` = `Uploaded` | `Notes` (columns A-M).
   Labels for the link cells: `Reel`, `LinkedIn video`, `Blog`, `LinkedIn post`, `X post`, `Folder`. If a piece wasn't made (e.g. `no-video`), write `Not made` and why instead of a link.
   Write each link as a formula with a short label so the cell stays readable: `=HYPERLINK("https://drive.google.com/file/d/<id>/view","Reel")`. For the folder use `https://drive.google.com/drive/folders/<id>`. Use `update_formulas` for the row, then `get_values` to verify.
5. On the topic's `Post_Calendar` row, add "Links: Content_Links row N" to the end of Notes, keeping what is already there. Leave Status as the user set it.
6. Tell the user the Drive folder link and which sheet row was added.

If the user changes a video, the blog or a post after upload, upload the new version with the same name (for an `.md`, `update_file` on the existing Drive file keeps its link), and write "replaced <date>" in Notes rather than adding a second row.

## Autopilot mode

For a scheduled run with nobody to answer. Everything above still holds (Facts first, brand rules, the storytelling playbook, every check) except where this section says otherwise. Never stop to ask: where a step says ask or wait, make the safe choice below and note it in the review summary.

**Before you start.** Read the strategy sheet's `Content_Links` tab. If 3 or more rows have Status `Ready for review`, make nothing: end with a one-line summary saying how many packs are waiting and their topics. If a pack folder for the same topic already exists in Drive `Content` (`search_files`), pick another topic.

**0. Topic.** From `Post_Calendar`, take the lowest-numbered row with Status `Idea` whose *Proof or asset needed* you can meet yourself from stynar.com, its docs and blog, or the Stynar MCP tools' read-only answers. Skip any row that needs a real quote, real numbers or analytics, a recorded demo, a co-founder's or founder's confirmation, written permission, final pricing or pilot terms, a populated changelog, or anything else only a person can give. Never use the "Parked" rows. If no row qualifies, write a free topic: one idea, in the pillar used least in the last 4 `Content_Links` rows, that obeys every hard rule and needs no human proof. Never add or move rows in `Post_Calendar`.

**1-2. Facts and script** as written. A fact you can't source is left out, never guessed.

**3. Video: plan only.** Don't render. Clone or update the library (`sh scripts/autopilot-setup.sh` from the repo root does it, with no packages) and read `$LIB/styles/*/style.json` and the chosen style's `STYLE.md`. Pick the style yourself by the rules in 3a, never one used in the last 3 `Content_Links` rows (column E), and name 2 alternatives with a line each in the summary. Write the film plan in the pack's `video/` folder: `TREATMENT.md` (the library's format, DIRECTOR.md §4, with both frame sizes), `lines.json` (the narration in the library's format, with `reel: cut` lines marked) and `STYLE-PICK.md` (the style slug, why, the 2 alternatives, and the brand colour notes). Don't write film code you can't check: render mode builds it.

**4-6. Blog, X and LinkedIn** as written. Put `[VIDEO: <slug>-linkedin.mp4, rendered in render mode]` where the embed goes.

**7. Check** as written. On a calendar row, set Status to `Drafted` and write the Drive folder link in Notes.

**8. Save, without waiting for approval.** Uploading to the private Content folder isn't publishing. Make the piece's folder `<YYYY-MM-DD>-<slug>` in `Content` with the Drive connector, then upload as `.md`/text files (never Google Docs): `script.md`, `<slug>-blog.md`, `<slug>-linkedin-post.md`, `<slug>-x-post.md`, and a `video` subfolder holding `TREATMENT.md`, `lines.json` and `STYLE-PICK.md`. Check each returned `fileSize`. Append the `Content_Links` row with the video cells as `Not made yet: render mode` and Status `Ready for review`.

**Review summary.** End the run with a short message to the user: the topic and its calendar row (or "free topic" and its pillar), the audience label, the Drive folder link, a one-line hook from each piece, the X single-post character count, the style picked with its 2 alternatives, anything that still needs a person (proof to confirm, UI steps to click through once), and how to get the videos: run `/stynar-content render <date-slug>` on the Mac. Say plainly that nothing has been posted.

**Never, in autopilot:** post, publish or schedule anything; send email or messages; spend Stynar credits or use any Stynar tool that changes something (read-only tools only); change sheet cells other than the two calendar cells and the new `Content_Links` row. If a connector fails, save what you can and say in the summary what didn't save.

## Render mode

Run by the user on a machine with the film tools (`lemo-opuscar` installed, `sh setup.sh deps voice music` done) and Google Drive for desktop. `<date-slug>` names a pack folder that autopilot made in Drive `Content`.

1. Find the pack in the Drive for desktop `Content` folder (Mac: `~/Library/CloudStorage/GoogleDrive-amitbarvestynar@gmail.com/My Drive/Content/`; Windows: the Google Drive letter's `My Drive\Content\`). Copy it to `content/<date-slug>/` in the current folder and work there, so render frames never sync to Drive.
2. Read `script.md`, `video/STYLE-PICK.md`, `video/TREATMENT.md` and `video/lines.json`. Tell the user the style autopilot picked and its alternatives in one line, and go on with the pick unless they name another.
3. Do step 3b: build the film project from the treatment and narration with the film skill, run its checks and approval points, and render both cuts.
4. After the user approves the rendered cuts, do step 8's video part: copy both mp4s, both posters and both `.srt` into the pack's Drive for desktop folder, wait for sync, and replace the two `Not made yet` cells in the pack's `Content_Links` row with the links. Leave Status for the user to change.

**Never publish or post anything** (LinkedIn, X, the blog CMS) without the user's yes for that specific post. This skill drafts and the user ships. Uploading to the private Content folder and logging links isn't publishing.
