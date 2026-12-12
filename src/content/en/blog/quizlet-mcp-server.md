---
title: "Quizlet MCP: How to Connect Quizlet to Claude"
description: "Connect the official Quizlet MCP connector in Claude, turn notes into a new flashcard set, and review it in Claude or open it in Quizlet."
image: "/blog/quizlet-mcp-server.png"
date: "2026-09-12"
updated: "2026-12-12"
keywords:
  - "Quizlet MCP"
  - "Quizlet MCP server"
  - "Quizlet Claude connector"
  - "connect Quizlet to Claude"
  - "Quizlet Codex"
  - "Quizlet ChatGPT app"
  - "Quizlet API alternative"
---

Quizlet has an official MCP connector for Claude. Give Claude a short note, and the connector can turn it into a new Quizlet flashcard set you can flip through in the same chat.

**Facts checked:** December 12, 2026.

> **Disclosure:** I am Kirill Markin, and I build Nibomo, whose MCP server and Agent API appear as alternatives below. Nibomo cannot connect to a Quizlet account or import a Quizlet URL.

## Connect Quizlet in Claude

1. In Claude, go to **Settings → Connectors → Quizlet**, choose **Connect**, and follow the sign-in prompts. If your sidebar uses **Customize**, open **Customize → Connectors**, select **+**, and choose **Quizlet**. You can also choose **Add to Claude** from the marketplace listing. [Claude connector settings](https://support.claude.com/en/articles/11176164-use-connectors-to-extend-claude-s-capabilities) · [Quizlet in Claude Marketplace](https://claude.com/marketplace/connectors/quizlet)
2. Ask Claude to use Quizlet to make a small set. Try the prompt below, or substitute a note you have permission to share.

   > Use Quizlet to create a new set of three flashcards from this note. Evaporation turns liquid water into water vapor. Condensation turns water vapor into liquid water. Freezing turns liquid water into ice.

3. Flip through the cards in Claude and check them against the note. Open the set in Quizlet if you want to edit the cards or use more study modes. [Quizlet's guide to creating sets in Claude](https://help.quizlet.com/hc/en-us/articles/49258738112525-Create-flashcard-sets-directly-in-Claude)

Anthropic lists `https://api.quizlet.com/v4/partner/v1/claude/mcp` as the Claude partner endpoint. The listed tools generate flashcards and check generation status. Reading your existing library, editing cards from Claude, syncing changes, using the connector in Codex, and getting self-service Quizlet developer access fall outside the documented workflow. [Quizlet in Claude Marketplace](https://claude.com/marketplace/connectors/quizlet)

![A gardener carries one young plant from a closed greenhouse into a garden bed with branching drip irrigation](/blog/quizlet-mcp-server.png)

## Choose the shortest supported path

| What you want to do | Supported route | What to expect |
| --- | --- | --- |
| Create a new Quizlet set from notes in Claude | Quizlet's official Claude connector | Review the new set in Claude or open it in Quizlet |
| Create a new Quizlet set from a ChatGPT conversation | Quizlet's official ChatGPT app | Use `@Quizlet` to create and preview the set, then open it in Quizlet |
| Move terms and definitions from a set you created | Quizlet's website export | A one-time text copy you can save and check |
| Let Claude, Codex, or another agent repeatedly read or edit flashcards | A flashcard system with a documented MCP server or agent API | Authenticated reads and writes in the destination workspace |
| Build software that works with Quizlet account data | Look for official developer documentation or an authorized partner route | Confirm credentials and supported operations for your use case |

See the [Quizlet guide for ChatGPT](https://help.quizlet.com/hc/en-us/articles/44716146144909-Create-flashcard-sets-directly-in-ChatGPT) for setup or the [Quizlet API overview](/blog/quizlet-api/) for developer access.

## Make a creator-owned export reversible

Quizlet's [official export instructions](https://help.quizlet.com/hc/en-us/articles/360034345672-Exporting-your-sets) say that only the creator can export a set, and only on the website. The flow is **More → Export → Copy text**. It includes terms and definitions; Quizlet says images cannot be exported and copied sets are not eligible.

For a set you created, a cautious transfer is short:

1. Use Quizlet's website export and paste the result into a plain-text file.
2. Save an untouched UTF-8 copy before changing separators, line breaks, or wording.
3. Edit a duplicate, not the raw export.
4. Check a sample from the beginning, middle, and end, plus multiline definitions and non-Latin characters.
5. Import or attach the working copy, preview a few fronts and backs, and only then save cards.
6. Keep the Quizlet set and raw file until the destination deck has been opened and tested.

The complete separator, CSV, and file checks are in [How to Export Quizlet Sets in 2026](/blog/how-to-export-quizlet-sets-and-turn-them-into-fsrs-flashcards/). The important limit is easy to miss: the export transfers card text, not Quizlet images, folders, study history, mastery state, or scheduling.

That is why keeping the move reversible matters. If a multiline definition becomes two cards or a separator shifts the fields, the raw file gives you a clean reference.

## What Claude and Codex can use after the export

Nibomo publishes a remote MCP endpoint at:

`https://mcp.nibomo.com/mcp`

> [Connect to Claude](https://claude.ai/directory/nibomo) · [Documentation](/docs/mcp-connector/)

Its [MCP connector documentation](/docs/mcp-connector/) defines eight tools: `list_workspaces`, `sql_query` for reads, `sql_execute` for writes, `get_guide` for reference guides, plus `next_review_card`, `reveal_answer`, and `submit_review` for reviews. Interactive MCP clients can authorize with OAuth. Terminal agents can instead start from the [Agent API documentation](/docs/api/) and use the published HTTP flow.

`get_usage_limits` — strictly read-only account plan, limits, and current monthly AI usage; it does not read or change cards.

This does not turn Nibomo into a Quizlet connector. The supported workflow is:

1. export text from a creator-owned Quizlet set;
2. preserve the raw file and inspect a working copy;
3. use **Library → Import → Import from Quizlet** in the Nibomo web app to paste the export and start the AI import. Check the saved cards against the source; and
4. connect the resulting Nibomo workspace to a compatible client for future reads and writes.

For Claude, the connector steps are in [How to Connect Nibomo to Claude with MCP](/blog/how-to-connect-flashcards-to-claude-with-mcp/). Codex and other agents can use the documented MCP or Agent API route their environment supports.

Nibomo cannot read a Quizlet URL, mirror a Quizlet account, synchronize later Quizlet changes, or recover images and study history omitted from the export. It creates its own cards and new scheduling state from material you choose to bring over.

If you are deciding whether that trade is worthwhile beyond agent access, see the [open source Quizlet alternative comparison](/blog/quizlet-alternative/).

## Keep the permission boundary smaller than the job

A public contract removes some integration guesswork, but it does not make every MCP action safe. OAuth authenticates the connection. It does not guarantee that an AI-generated card is correct, keep returned card data inside the flashcard service, or decide whether an edit matches your intent.

Nibomo separates read operations from its write tools: `sql_execute` for cards and decks, `submit_review` for reviews. The OAuth credential still covers the connector surface, so tool blocking and approval behavior depend on the client. Start with a small, non-sensitive workspace. Let the agent read only the data needed for the task, keep writes on per-call approval when the client supports it, and inspect the workspace and proposed change before accepting it.

Do not connect private study material until you have checked the AI client’s retention and data-handling terms. For a first transfer, keep the raw export, preview a few cards, approve a narrow write, and verify the result in the destination app before doing more.

## Do not turn private browser traffic into an API

A request visible in browser developer tools is not a public Quizlet API. Private endpoints can depend on session cookies, internal formats, and behavior that changes without notice. Any automated use also has to comply with [Quizlet's Terms of Service](https://quizlet.com/tos) and with the permissions you have for the material.

Use the official Quizlet connector when you want to make and review a new set in Claude. For a one-time move, export a set you created. If you need an agent to keep reading and editing those cards, transfer a checked copy to a workspace that documents those operations.
