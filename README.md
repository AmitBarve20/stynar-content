# Stynar content workflow (Claude Code)

One Stynar topic in, a full content pack out: a short film made in code (9:16 reel + 4:5 LinkedIn cut, with
voiceover and captions), an SEO blog post, an X post + thread, and a LinkedIn post, all in
`content/<date>-<slug>/` of whatever folder you run it in.

The workflow itself is in [`plugins/stynar-content/skills/stynar-content/SKILL.md`](plugins/stynar-content/skills/stynar-content/SKILL.md);
brand rules, palette and source IDs are in `references/brand.md`; the storytelling rules every script follows are in `references/storytelling-playbook.md`; house-style examples in `references/examples/`.

## Install (pick one)

**A. As a plugin (updates with `git pull` on GitHub's side):** in Claude Code, on any machine signed in to GitHub
with access to this private repo:

```
/plugin marketplace add AmitBarve20/stynar-content
/plugin install stynar-content@stynar-content
```

**B. As a user skill:** clone the repo, then run `install.ps1` (Windows) or `sh install.sh` (Mac/Linux).
Re-run after `git pull` to update.

## Use

In any folder, ask Claude "make the next Stynar post", "do post #5", or type `/stynar-content <topic> [no-video] [style:<name>]`.

## Autopilot

A scheduled Claude Code run calls `/stynar-content autopilot` (twice a week). Each run picks the next calendar row it can
make without human proof (or a free topic once the calendar runs out), writes the script, film plan, blog, X post and
LinkedIn post, saves them to the Drive `Content` folder and logs a `Content_Links` row as `Ready for review`. It never posts.
It skips a run when 3 packs are already waiting for review.

Cloud runs have no headless browser, so videos are rendered on your machine: `/stynar-content render <date-slug>`
builds both cuts from the pack's film plan, then uploads them and fills in the links. Details: the Autopilot mode and
Render mode sections of `SKILL.md`.

## Needs

- The **lemo-opuscar** skill and library for the films (github.com/lemomo-ai/lemo-opuscar). Skip with `no-video`.
- Google Drive and Google Sheets connectors for the upload and link-log step (step 8).
- Google Drive for desktop to upload the videos (otherwise you drag them in by hand).

Nothing is published automatically: the skill drafts, you approve and post.
