# analyze_style

> Analyze an image at 4 levels: category, brand style, design elements, and aesthetic vector.

## When to call

User sends an image and asks any of:
- "What style is this?"
- "Analyze this design"
- "What kind of design is this?"
- "Identify the visual style"

This tool produces **structured data** (not prose). Pair it with `explain_aesthetic` for human-readable explanation.

---

## Input

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `image` | string (URL or base64) | ✅ | The image to analyze |
| `depth` | `"quick" \| "standard" \| "deep"` | ⬜ Default: `"standard"` | How much detail to extract |

### `depth` values

- **quick**: Only Level 1 (category) + Level 4 (DNA vector). Fast, ~1-2s.
- **standard** (default): Levels 1-4. ~3-5s.
- **deep**: Adds component-level analysis (Level 3 detail). ~8-10s.

---

## Output

```json
{
  "level1": {
    "category": "web_page | poster | photography | product | ui_design | illustration | architecture | video_still | unknown",
    "subCategory": "landing_page | dashboard | product_card | portrait | landscape | ...",
    "confidence": 0.0,
    "description": "Brief one-line description"
  },
  "level2": {
    "brandStyles": [
      { "name": "apple | linear | raycast | notion | arc | material | brutalism | cyberpunk | swiss | vaporwave | ...", "confidence": 0.0 }
    ],
    "designEra": "2024-2025 Modernist",
    "influences": ["swiss_design", "modernist"]
  },
  "level3": {
    "colors": {
      "palette": ["#FFFFFF", "#F5F5F7", "#1D1D1F", "#0071E3"],
      "scheme": "monochromatic_with_accent | dark_with_accent | neon_contrast | warm_analog | ...",
      "dominantHues": ["neutral", "blue"]
    },
    "typography": {
      "primaryFont": "San Francisco | Inter | Helvetica | ...",
      "classification": "neo_grotesque | serif | monospace | futuristic | ...",
      "weights": ["400", "600", "700"]
    },
    "layout": {
      "type": "hero_centered | asymmetric_grid | broken_grid | ...",
      "grid": "12_col | custom | experimental | none",
      "whiteSpace": "expansive | moderate | minimal"
    },
    "components": ["hero_section", "navigation_bar", "feature_grid", "..."],
    "animations": ["parallax_scroll", "fade_in", "..."]
  },
  "level4": {
    "minimalism": 0.0,
    "glassmorphism": 0.0,
    "darkMode": 0.0,
    "cinematic": 0.0,
    "premium": 0.0,
    "playful": 0.0,
    "organic": 0.0,
    "technical": 0.0,
    "appleStyle": 0.0,
    "linearStyle": 0.0
  }
}
```

---

## Example

**User**: "Analyze this landing page I screenshotted"

**Tool call**:
```json
{
  "image": "https://example.com/screenshot.png",
  "depth": "standard"
}
```

**Response** (truncated):
```json
{
  "level1": {
    "category": "web_page",
    "subCategory": "landing_page",
    "confidence": 0.95,
    "description": "Apple.com iPhone 15 Pro 落地页"
  },
  "level2": {
    "brandStyles": [
      { "name": "apple", "confidence": 0.96 },
      { "name": "minimal", "confidence": 0.92 }
    ]
  },
  "level4": {
    "minimalism": 0.95,
    "premium": 0.93,
    "appleStyle": 0.96
  }
}
```

---

## Error handling

| Error | When | What to do |
|-------|------|------------|
| `INVALID_IMAGE` | URL unreachable or not an image | Ask user to re-upload |
| `RATE_LIMITED` | Too many calls | Wait 30s and retry |
| `VISION_UNAVAILABLE` | Model down | Tell user to try later |

---

## Implementation notes

- Powered by Gemini 2.5 Flash / 2.0 Flash (fast, cheap, vision-strong)
- 4-level analysis prompt is shared with the MineMuse web app
- JSON output is **strict** (no prose). Wrap with `explain_aesthetic` for prose.
