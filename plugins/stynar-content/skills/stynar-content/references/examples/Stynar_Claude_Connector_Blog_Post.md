# SEO details

- **SEO title (title tag):** How to Connect Stynar to Claude: Run Cold Email from Claude in 4 Steps
- **Meta description:** Add the Stynar connector to Claude in four steps. Then find leads, draft cold emails and set up campaigns just by asking Claude. Nothing sends until you approve it.
- **URL slug:** /blog/connect-stynar-to-claude
- **Primary keyword:** Stynar Claude connector
- **Secondary keywords:** cold email in Claude, Claude MCP connector, Claude custom connector, AI cold email campaign, find leads with Claude
- **Image alt text (video poster):** Stynar connector turned on in Claude's Connectors menu
- **Embed:** the walkthrough video (stynar-screencast.mp4), placed under the introduction

---

# How to Connect Stynar to Claude and Run Cold Email from a Chat

You already ask Claude to write, research and plan. With the Stynar connector, you can also ask it to run your cold email: find the right people, draft the emails and set up the campaign, all from a normal chat.

This guide shows how to add the Stynar connector to Claude in four steps, and what you can do once it's connected.

*[Embed the walkthrough video here]*

## What is the Stynar connector for Claude?

Stynar is a cold email outreach platform. It covers lead search, campaigns sent from your own mailboxes with follow-ups, a replies inbox and booked meetings.

The Stynar connector is a remote MCP server (Model Context Protocol) at `https://mcp.stynar.com`. MCP is the open standard AI apps use to connect to other tools, so the same connection also works in other MCP apps. Once you add it, Claude can use Stynar's tools for you, such as finding leads, creating a campaign or reading a campaign report.

You stay in control the whole time. Claude asks before it does anything that matters, and **nothing sends until you say yes.**

## Before you start

You'll need:

- A Stynar account
- The Claude app (desktop or web) on a plan that lets you add custom connectors
- The Stynar connector URL: `https://mcp.stynar.com` (listed on [stynar.com/mcp](https://stynar.com/mcp))

There are no API keys to copy. You sign in with your normal Stynar login.

If you use Claude through a company workspace and can't see the option to add a connector, ask your workspace admin.

## How to add the Stynar connector to Claude (4 steps)

### Step 1: Open Connectors and add a custom connector

In Claude, go to **Customize → Connectors**. Click **+ Add**, then **Add custom connector**.

### Step 2: Name it and paste the URL

Type **Stynar** as the name and paste the server URL:

```
https://mcp.stynar.com
```

Click **Continue**. For sign-in, keep **Sign in now** and **Use Claude's published identity (Recommended)**, then click **Add**. Stynar now appears in your connector list as a custom connector.

### Step 3: Connect and approve access

Click **Connect** on the Stynar row. A Stynar window opens. Sign in to your Stynar account and choose the access you want to give Claude:

- **Read:** Claude can look at your leads, campaigns and reports.
- **Make changes:** Claude can also create campaigns and update them for you.

Click **Approve**. The window closes and the connector shows as connected.

### Step 4: Turn Stynar on in a chat

Open a new chat, click **+**, open **Connectors** and switch **Stynar** on. That's it. Claude can now use Stynar in that conversation.

## What you can do with Stynar in Claude

Ask in plain words. For example:

> "Find heads of marketing at Series A SaaS companies in London, and draft a campaign."

Claude will:

1. **Find leads** using Stynar's lead search and show you who it found.
2. **Draft the emails**, including follow-ups. Stynar's AI personalisation can add a line written for each lead.
3. **Set up the campaign** as a draft, sending from your own mailbox.
4. **Ask before starting.** Claude shows you the campaign, the sending account, the leads and the full email copy, then waits for your yes.

Once a campaign is running, you can keep working from the same chat:

- "How is my campaign doing?" for a campaign report
- "Show me the latest replies" to see your inbox
- "Pause the campaign" if you need to stop it
- "What meetings have been booked?" for your booked meetings

## Why run cold email from Claude?

- **One place to work.** Research, writing and sending happen in the same conversation, without switching between tabs and tools.
- **Plain-language control.** You describe who you want to reach and what to say. Claude handles the steps.
- **You approve every send.** Claude prepares everything, but you decide when anything goes out.
- **Your own mailboxes.** Campaigns send from the accounts you already use.

## Frequently asked questions

### What is the Stynar MCP server URL?
It's `https://mcp.stynar.com`, as listed on [stynar.com/mcp](https://stynar.com/mcp). Paste it when you add Stynar as a custom connector in Claude.

### Where do I add a connector in Claude?
In the Claude app, go to **Customize → Connectors**, then **+ Add → Add custom connector**. Some older guides call this Settings → Connectors.

### Will Claude send emails without asking me?
No. Claude prepares the leads, emails and campaign, then shows you everything and waits for a clear yes before starting.

### What's the difference between Read and Make changes?
**Read** lets Claude look at your Stynar data, such as leads, campaigns and reports. **Make changes** also lets it create and update campaigns. You choose when you approve the connection.

### Do I need an API key?
No. You sign in with your normal Stynar login when you click Connect, and choose what Claude may do. You can also connect with read-only access.

### Do I need to turn the connector on in every chat?
Turn it on from the **+** menu in any chat where you want Claude to use Stynar.

### How do I disconnect Claude from Stynar?
In Stynar, go to **Settings → API keys → Connected AI apps** and revoke the connection. Access stops immediately.

### Where can I find the full setup guide?
At [stynar.com/mcp](https://stynar.com/mcp). Open the **Claude** tab for the Claude steps.

## Get started

Add the Stynar connector to Claude today and run your next cold email campaign from a single chat.

**[Connect Stynar to Claude →](https://stynar.com/mcp)**
