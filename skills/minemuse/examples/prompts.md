# Examples (Prompt 复制即可用)

> 复制下面的 prompt 粘贴到 Claude 中,Claude 会自动调用 MineMuse 工具。

## Example 1: 理解一张设计图

```
[粘贴一张图片]

请分析这张图,告诉我:
1. 它是什么风格?(analyze_style)
2. 为什么好看?(explain_aesthetic)
3. 如果我想做类似的设计,该用什么参数?(generate_design_brief)
```

## Example 2: 帮我做 X 风格的设计

```
我想做一个 SaaS 产品落地页,风格类似 Linear,极简、暗色。
请直接给我一份完整的设计 brief。
```

## Example 3: 我的审美变化

```
用 mineMuse.track_evolution 看看我过去 30 天的审美变化。
```

## Example 4: 找出我的盲区

```
看看我最近 10 次分析的 DNA,告诉我哪些维度我从来没有分析过。
(我自己不知道我喜欢什么)
```

## Example 5: 解释 + 复用

```
我很喜欢 Dribbble 上 [某设计师] 的风格。请用 explain_aesthetic 解释他为什么好,
然后用 generate_design_brief 给我一份可复用的参数。
```

## Example 6: 风格迁移

```
我有一张 UI 截图,请用 analyze_style 分析它的 DNA,
然后用我的 DNA profile (粘贴 JSON) + generate_design_brief,
把它的风格调整成更符合我喜好的样子。
```
