# Stynar inside Claude — Mascot Screencast treatment

A ~54 s product walkthrough for LinkedIn: the real Claude interface, redrawn in code, with a pixel Stynar mascot acting out what the connector does. 1080×1350 (4:5), 30 fps, English voice (Kokoro `af_heart`), captions in frosted pills, −14 LUFS.

## Brief, as decided
- **Steps:** Anthropic's help pages (support.claude.com articles 11175166 and 11176164, read 22 Nov 2026) are the source for Claude's labels: **Customize → Connectors**, **+ Add → Add custom connector**, name and URL, **Continue**, the sign-in settings (**Authentication: Sign in now** · **OAuth client: Use Claude's published identity (Recommended)**), **Add**, then **Connect** on the connector. In a chat it's **+ → Connectors → toggle**. Stynar's docs (stynar.com/docs/mcp/connect) give the name, the URL `https://mcp.stynar.com` and the Stynar approval page (sign in, Read or Make changes, approve).
- **Where the docs don't say,** I fill in with plain, neutral UI. The Stynar consent page layout is my redraw of what Stynar's docs describe. Claude's dialog title and field labels aren't given in the help pages, so the fields are labelled "Name" and "Remote MCP server URL" (the docs' own wording for the values). No Anthropic logo appears. The Claude window uses its warm light theme with look-alike open fonts.
- **Mascot:** "Pip-S", the Stynar S logo as a 16×16 pixel character in Claude's clay colour (#D97757, at your request) with the circular-arrow ring, two eyes and stubby legs. It's the connector's agency: it stands on the field when its name is typed, rides the toggle on, runs along the leads, holds a pixel pencil while emails are drafted, and waits on the "yes".
- **Wallpaper:** a soft Stynar-green gradient desktop, so the brand frames every shot without touching Claude's colours.
- Steps are checked against the docs; nothing beyond them is claimed. No prices or credits.

## Three structures
1. **One continuous take through four chapters** (Add → Set up → Connect → Use), ending in a real send. Chosen: a set-up tutorial is a sequence, and the payoff is the product working.
2. A race: two windows side by side, an old outbound tool stack vs Stynar in Claude. Fun, but it spends half the film on someone else's UI.
3. Mid-task first: open on a campaign already drafted in Claude, then rewind to "here's how it got here". A strong hook, but it doubles the length.

## Logline and arc
*A little pixel S moves into Claude in four clicks, and from then on it does the outbound while you decide.*
Setup: an empty Claude home; the mascot drops from the menu bar onto the chat box. Turn: the toggle flips on, a plain request turns into leads and drafts, and the film stops on "nothing goes out until you say yes". Ending: you say yes, the mascot rides the sent message out, and the window shrinks to the dock, leaving the mascot standing on the Stynar icon beside the link.

## Shots (one take; cuts only under chapter pills)
| # | Time | Camera | What |
|---|---|---|---|
| 1 | 0–5.5 | full window on wallpaper, slow drift | Claude home (greeting, chat box). The mascot drops from the top bar, squashes on the chat box, looks at camera |
| 2 | 5.5–9.8 | push in to the sidebar | chapter 01. The cursor clicks **Customize**, then **Connectors**; the page slides in |
| 3 | 9.8–12.7 | push to the top-right | **+ Add** opens a menu → **Add custom connector** → the dialog |
| 4 | 12.8–18.3 | push in to the dialog fields | chapter 02. "Stynar" typed into Name (the mascot hops onto the field); ⌘V pastes `https://mcp.stynar.com`; **Continue** |
| 5 | 18.4–21.9 | slow drift | sign-in settings: **Sign in now**, **Use Claude's published identity (Recommended)**; **Add**. The row "Stynar · Custom" appears |
| 6 | 22.0–25.5 | push to the row | chapter 03. **Connect** → the Stynar approval window opens over Claude |
| 7 | 25.6–30.3 | push in to the choices | Read / Make changes (the mascot points at each), **Approve**; the window closes, the mascot cheers on the row |
| 8 | 30.45–35.9 | whip-pan to a new chat | chapter 04. **+** → **Connectors** → the Stynar toggle; the mascot stomps it on |
| 9 | 35.95–38.8 | push to the caret | the request typed (key HUD), Enter |
| 10 | 38.9–42.8 | follow the mascot along the list | a "Stynar" tool chip, the lead rows (the mascot runs along them), a draft email (pixel pencil) |
| 11 | 42.6–45.9 | room-tone drop, push-in + vignette freeze | Claude asks before starting: "Nothing sends until you say yes." The mascot waits, looking at the cursor |
| 12 | 45.9–47.0 | release | "Yes, start it" typed and sent; a start chip; the mascot rides the sent message up |
| 13 | 47.0–54 | pull back; the window shrinks into the dock | the desktop wallpaper shows Stynar + `stynar.com/mcp`; the mascot lands on the Stynar dock icon, blinks, holds |

## Sound
- The music has two resolutions. A hi-fi band (electric piano, upright bass, a tight brushed kit, glockenspiel) is Claude's world. A chiptune pulse lead is the mascot, playing its notes when it lands or acts.
- Tom fills land at the chapter seams. The drums drop out before the freeze, then room tone, then the band comes back on "yes".
- Foley: keyboard thocks with human timing jitter, trackpad clicks, menu pops, a dialog swish, a toggle click, tool-chip ticks and a send whoosh. The mascot's steps, jumps and landings are 8-bit.
- The voice is ducked over the music, and foley is kept off the product names.

## Against the library demo
Compared with the library demo (*Clawd Moves In*), these all differ:
- **Mascot:** our own pixel Stynar S, not the Claude Code mascot.
- **Opening:** the mascot drops onto an empty Claude home, rather than climbing out of a terminal logo.
- **Story:** a four-step connector setup through Customize → Connectors, a dialog and an approval window, then a real send. The demo covered prompts, plan mode, a diff and a preview.
- **Signature moments:** the mascot stomps the toggle on, runs along the leads, and freezes on "nothing sends until you say yes".
- **Ending:** the window shrinks into the dock, the mascot lands on the Stynar icon, and the desktop shows the link. The demo ended on a karaoke slogan card and a dark-mode return.
- **Camera path:** the light theme throughout; no split screen or dark-mode takeover.

## Final timings
Voice starts at 0.6, 5.6, 9.9, 12.8, 18.4, 22.0, 25.6, 30.45, 35.95, 38.9, 43.0 and 46.8 s (`film.js`, `VO`). Every visual beat hangs on a spoken word, read from `voices/words.json`. Chapter wipes start at 5.0, 12.05, 21.3 and 29.9 and last 1.6 s each (0.45 s in, 0.7 s hold on the chapter title, 0.45 s out). The silence before the promise is at 42.6, the window shrinks at 47.2, and the mascot lands on the dock at 48.25. 54 s, 30 fps.

## Honest gaps
- Claude's dialog title and field labels, the Customize page layout, the + menu's other items, the greeting and the sidebar items are plain redraws. Anthropic's help pages don't give them.
- The Stynar approval window is drawn from Stynar's docs (sign in; Read / Make changes; approve), not from its real page.
- Claude's model picker is shown as "Opus 5.5".
- Check all of these against the live apps before posting.
