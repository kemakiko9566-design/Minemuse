# explain_aesthetic

> Explain in plain Chinese (or English) **why** an image looks good. Targets non-designers.

## When to call

User asks any of:
- "Why does this look good?"
- "What's so appealing about this?"
- "Explain this design to me"
- "What can I learn from this?"
- "What makes Apple/Linear/X's design work?"

This tool produces **prose explanation** (not structured data). For raw analysis, use `analyze_style` first.

---

## Input

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `vision_result` | object | ✅ | Output from `analyze_style` (the `level1-4` data) |
| `user_level` | `"beginner" \| "intermediate"` | ⬜ Default: `"beginner"` | Audience level |
| `locale` | `"zh-CN" \| "en-US"` | ⬜ Default: `"zh-CN"` | Output language |

### `user_level` differences

- **beginner**: Use everyday metaphors, avoid design jargon, give concrete examples
- **intermediate**: Can reference design principles (white space, rhythm, hierarchy) but still explain them

---

## Output

```json
{
  "summary": "一句话总结 (≤25 字)",
  "highlights": [
    {
      "category": "color | typography | layout | motion | concept | contrast | spacing",
      "title": "亮点名称 (4-6 字)",
      "description": "为什么这个点让设计更好 (2-3 句通俗解释)",
      "designPrinciple": "背后的设计原理 (1 句,可类比生活)"
    }
  ],
  "actionableTips": [
    "下次你可以这样做: 具体可执行建议 1",
    "下次你可以这样做: 具体可执行建议 2",
    "下次你可以这样做: 具体可执行建议 3"
  ],
  "avoidThese": [
    "常见错误 1",
    "常见错误 2"
  ]
}
```

Returns **3-5 highlights** (sorted by importance), **3 actionable tips**, **1-2 anti-patterns**.

---

## Example

**User**: "为什么 apple.com 这么好看?我不是设计师"

**Tool call** (after `analyze_style`):
```json
{
  "vision_result": { "level1-4": "..." },
  "user_level": "beginner",
  "locale": "zh-CN"
}
```

**Response**:
```json
{
  "summary": "图书馆般的克制,产品自己说话",
  "highlights": [
    {
      "category": "spacing",
      "title": "极致呼吸感",
      "description": "整页内容稀稀疏疏,产品图片之间有大量留白。这不是'空',而是给每个产品独立的'舞台'。眼睛不会被多余信息干扰,直接看到产品本身。",
      "designPrinciple": "留白就像演讲中的停顿,没有它所有词都挤在一起,听者很快疲劳。"
    },
    {
      "category": "typography",
      "title": "单一字体家族",
      "description": "从头到尾只用一个字体(SF Pro),靠粗细(400/600/700)和大小制造层级。",
      "designPrinciple": "好的字体系统像一支训练有素的合唱团,声部清晰但不抢主唱。"
    }
  ],
  "actionableTips": [
    "做设计前,先决定'留多少白',再决定'放什么'",
    "字体不超过 2 种,用粗细大小建立层级",
    "如果全文都是重点,那就等于没有重点"
  ],
  "avoidThese": [
    "不要用 3 种以上字体,会显得杂乱",
    "不要试图把每个像素都填满,留白是设计的一部分"
  ]
}
```

---

## Style guidelines for output

- **Tone**: 像一位耐心的设计老师对学生讲话
- **Length**: 每个 description 2-3 句话,**不超过 80 字**
- **Metaphors**: 来自日常生活(图书馆、咖啡馆、爵士乐、合唱团、舞台灯、钟表)
- **Avoid**: minimalism, whitespace, hierarchy, rhythm 等术语,或用完立即用通俗词解释
- **Specificity**: 给出具体数字(8px 网格、400/600/700 字重)而非"统一"
- **Anti-patterns**: 1-2 条,**简短**且**有场景**(如"不要把霓虹色用到金融产品")

---

## Error handling

| Error | When | What to do |
|-------|------|------------|
| `INVALID_VISION_RESULT` | Missing level1-4 fields | Re-run `analyze_style` first |
| `EMPTY_RESULT` | LLM returned nothing | Retry once, then ask user to clarify |
