---
name: minemuse
description: Train and track personal aesthetic DNA. Use when the user shares an image and wants to understand its style, asks "why does this look good?", wants to design something in a specific style, or wants to see their aesthetic evolution over time.
version: 2.0.0
author: WZQ
license: MIT
allowed-tools: Bash Read Write Edit Glob Grep
---

# MineMuse — Personal Aesthetic DNA Engine

MineMuse turns images into structured aesthetic knowledge. It is built for **non-designers** who want to:

1. **Understand** why a design looks good (not just feel it)
2. **Reuse** styles they've collected (with concrete, actionable parameters)
3. **Track** how their taste evolves over time

This skill exposes **4 tools** that any Claude conversation can call directly.

---

## When to use this skill

Trigger this skill when the user:

- Sends an image and asks about its **style, look, or feel**
- Asks **"why does this look good?"** or **"what makes this design work?"**
- Wants to design something **in the style of X** (e.g. "design a landing page like Linear")
- Asks about their **aesthetic preferences** or **taste profile**
- Mentions **"my style"**, **"aesthetic DNA"**, or **"design taste"**
- Wants a **complete design brief** they can hand to a designer or use in Figma

Do **not** trigger this skill when the user:

- Asks general design theory unrelated to their own taste
- Wants to copy a specific copyrighted image (use generic tools instead)
- Needs OCR / text extraction (use Read tool)

---

## Tools exposed

| Tool | What it does | When to call |
|------|--------------|--------------|
| `analyze_style` | 4-Level vision analysis (category, style, elements, DNA vector) | User sends an image and asks for analysis |
| `explain_aesthetic` | "Why does this look good?" in plain Chinese | User asks why something is appealing |
| `generate_design_brief` | Actionable design parameters (colors, fonts, spacing) | User wants to design in a specific style |
| `track_evolution` | Aesthetic DNA over time, with trends | User asks about taste evolution or progress |

Each tool has its own detailed spec in `tools/`:

- [tools/analyze_style.md](tools/analyze_style.md)
- [tools/explain_aesthetic.md](tools/explain_aesthetic.md)
- [tools/generate_design_brief.md](tools/generate_design_brief.md)
- [tools/track_evolution.md](tools/track_evolution.md)

---

## How to use this skill

### Quick start (no setup)

The skill works out-of-the-box using vision-capable Claude. Just ask:

> "Analyze this image: [attach image]. Why does it look good?"

Claude will call `analyze_style` then `explain_aesthetic` automatically.

### With MineMuse Web (recommended)

For persistent DNA storage and tracking, install the MineMuse web app:

1. Visit `https://minemuse.app` (or self-host)
2. Generate an API key in Settings
3. Set `MINEMUSE_API_KEY` environment variable
4. Claude will use the web app for `track_evolution` and persistent storage

### Local MCP server (advanced)

For self-hosted use, run the MCP server:

```bash
cd skills/minemuse/server
npm install
npm run build
MINEMUSE_API_KEY=xxx node dist/index.js
```

Configure in your Claude MCP client:

```json
{
  "mcpServers": {
    "minemuse": {
      "command": "node",
      "args": ["path/to/minemuse/server/dist/index.js"]
    }
  }
}
```

---

## Output philosophy

**Plain Chinese explanations, not jargon.** MineMuse is for non-designers. Every explanation must:

- Use everyday metaphors (图书馆、咖啡馆、爵士乐)
- Avoid design jargon (or explain it immediately)
- Be **specific and actionable** ("use 8px grid", not "be consistent")
- Show **why** something works, not just **what** it is

**Concrete parameters, not vibes.** Every design brief must include:

- Specific colors (hex codes)
- Specific fonts (with fallbacks)
- Specific numbers (radius, spacing, shadows)
- Specific anti-patterns to avoid

---

## Versioning

| Version | Status | Notes |
|---------|--------|-------|
| 2.0.x | Current | DNA tracking, 4-level analysis, parameter generator |
| 1.0.x | Legacy | Single-template analysis, no DNA |

---

## Credits

Built solo by WZQ. Powered by:
- Gemini 2.5 Flash / 2.0 Flash (vision)
- Next.js 15 + TypeScript (web)
- Dexie.js (local cache)
- Recharts (visualization)
