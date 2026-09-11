import { NextRequest, NextResponse } from 'next/server'

const PRICES: Record<string, { input: number; output: number }> = {
  'gemini-1.5-flash': { input: 0.075, output: 0.30 },
  'gemini-2.0-flash': { input: 0.10, output: 0.40 },
  'gpt-4o-mini': { input: 0.15, output: 0.60 },
  'gpt-4o': { input: 2.50, output: 10.00 },
  'claude-3-haiku': { input: 0.25, output: 1.25 },
  'claude-3-sonnet': { input: 3.00, output: 15.00 },
}

export async function POST(req: NextRequest) {
  try {
    const { imageBase64, prompt, apiKey, model = 'gemini-2.0-flash', mimeType = 'image/jpeg' } = await req.json()

    if (!apiKey) {
      return NextResponse.json({ error: 'Missing API Key' }, { status: 400 })
    }

    let resultText = ''
    let usage = { inputTokens: 0, outputTokens: 0 }

    if (model.startsWith('gemini')) {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            parts: [
              { text: prompt || 'Analyze this image. Describe its style, colors, composition, mood, and visual elements in detail.' },
              { inlineData: { mimeType, data: imageBase64 } },
            ],
          }],
        }),
      })

      if (!response.ok) {
        const errorBody = await response.text()
        return NextResponse.json({ error: `Gemini API error: ${response.status} - ${errorBody}` }, { status: response.status })
      }

      const data = await response.json()
      resultText = data.candidates?.[0]?.content?.parts?.[0]?.text || 'No analysis returned'
      usage = {
        inputTokens: data.usageMetadata?.promptTokenCount || 0,
        outputTokens: data.usageMetadata?.candidatesTokenCount || 0,
      }
    } else if (model.startsWith('gpt')) {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          messages: [
            {
              role: 'user',
              content: [
                { type: 'text', text: prompt || 'Analyze this image. Describe its style, colors, composition, mood, and visual elements in detail.' },
                { type: 'image_url', image_url: { url: `data:${mimeType};base64,${imageBase64}` } },
              ],
            },
          ],
          max_tokens: 1024,
        }),
      })

      if (!response.ok) {
        const errorBody = await response.text()
        return NextResponse.json({ error: `OpenAI API error: ${response.status} - ${errorBody}` }, { status: response.status })
      }

      const data = await response.json()
      resultText = data.choices?.[0]?.message?.content || 'No analysis returned'
      usage = {
        inputTokens: data.usage?.prompt_tokens || 0,
        outputTokens: data.usage?.completion_tokens || 0,
      }
    } else if (model.startsWith('claude')) {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model,
          max_tokens: 1024,
          messages: [
            {
              role: 'user',
              content: [
                { type: 'text', text: prompt || 'Analyze this image. Describe its style, colors, composition, mood, and visual elements in detail.' },
                { type: 'image', source: { type: 'base64', media_type: mimeType, data: imageBase64 } },
              ],
            },
          ],
        }),
      })

      if (!response.ok) {
        const errorBody = await response.text()
        return NextResponse.json({ error: `Claude API error: ${response.status} - ${errorBody}` }, { status: response.status })
      }

      const data = await response.json()
      resultText = data.content?.[0]?.text || 'No analysis returned'
      usage = {
        inputTokens: data.usage?.input_tokens || 0,
        outputTokens: data.usage?.output_tokens || 0,
      }
    } else {
      return NextResponse.json({ error: `Unsupported model: ${model}` }, { status: 400 })
    }

    const price = PRICES[model]
    let cost = 0
    if (price) {
      cost = (usage.inputTokens / 1_000_000) * price.input +
             (usage.outputTokens / 1_000_000) * price.output
      cost = Math.round(cost * 100000) / 100000
    }

    return NextResponse.json({
      analysis: resultText,
      usage,
      cost,
      model,
    })
  } catch (error) {
    console.error('Vision cloud API error:', error)
    return NextResponse.json({ error: 'Vision analysis failed: ' + (error instanceof Error ? error.message : 'Unknown error') }, { status: 500 })
  }
}
