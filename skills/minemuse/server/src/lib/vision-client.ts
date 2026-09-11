/**
 * Vision API Client
 * 抽象层,支持 Gemini / OpenAI / Claude
 */

import { fetch as undiciFetch } from 'undici'

interface VisionCallParams {
  apiKey: string
  provider: 'gemini' | 'openai' | 'claude'
  model: string
  image?: string
  systemPrompt: string
  userPrompt: string
  jsonMode?: boolean
}

export async function callVisionApi(params: VisionCallParams): Promise<any> {
  if (!params.apiKey) {
    throw new Error('API Key required. Set MINEMUSE_API_KEY environment variable.')
  }

  switch (params.provider) {
    case 'gemini':
      return callGemini(params)
    case 'openai':
      return callOpenAI(params)
    case 'claude':
      return callClaude(params)
    default:
      throw new Error(`Unsupported provider: ${params.provider}`)
  }
}

async function callGemini(params: VisionCallParams): Promise<any> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${params.model}:generateContent?key=${params.apiKey}`

  const parts: any[] = [{ text: params.userPrompt }]

  // 处理 image (URL 或 base64)
  if (params.image) {
    if (params.image.startsWith('http')) {
      // URL: 暂不支持,需要先下载转 base64
      throw new Error('Gemini provider requires base64 image. URL not yet supported.')
    } else {
      // base64
      const [meta, base64] = params.image.includes(',')
        ? params.image.split(',')
        : ['data:image/jpeg;base64', params.image]
      const mimeMatch = meta.match(/data:([^;]+)/)
      const mimeType = mimeMatch ? mimeMatch[1] : 'image/jpeg'
      parts.push({ inlineData: { mimeType, data: base64 } })
    }
  }

  const response = await undiciFetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: params.systemPrompt }] },
      contents: [{ parts }],
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 4096,
        responseMimeType: params.jsonMode ? 'application/json' : 'text/plain',
      },
    }),
  })

  if (!response.ok) {
    const err = await response.text()
    throw new Error(`Gemini API error: ${response.status} - ${err}`)
  }

  const data = (await response.json()) as any
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || ''

  if (params.jsonMode) {
    return parseJsonResponse(text)
  }
  return text
}

async function callOpenAI(params: VisionCallParams): Promise<any> {
  const response = await undiciFetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${params.apiKey}`,
    },
    body: JSON.stringify({
      model: params.model,
      messages: [
        { role: 'system', content: params.systemPrompt },
        {
          role: 'user',
          content: params.image
            ? [
                { type: 'text', text: params.userPrompt },
                { type: 'image_url', image_url: { url: params.image } },
              ]
            : params.userPrompt,
        },
      ],
      response_format: params.jsonMode ? { type: 'json_object' } : undefined,
      max_tokens: 4096,
    }),
  })

  if (!response.ok) {
    const err = await response.text()
    throw new Error(`OpenAI API error: ${response.status} - ${err}`)
  }

  const data = (await response.json()) as any
  const text = data?.choices?.[0]?.message?.content || ''
  return params.jsonMode ? parseJsonResponse(text) : text
}

async function callClaude(params: VisionCallParams): Promise<any> {
  const response = await undiciFetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': params.apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: params.model,
      system: params.systemPrompt,
      max_tokens: 4096,
      messages: [
        {
          role: 'user',
          content: params.image
            ? [
                { type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: params.image } },
                { type: 'text', text: params.userPrompt },
              ]
            : params.userPrompt,
        },
      ],
    }),
  })

  if (!response.ok) {
    const err = await response.text()
    throw new Error(`Claude API error: ${response.status} - ${err}`)
  }

  const data = (await response.json()) as any
  const text = data?.content?.[0]?.text || ''
  return params.jsonMode ? parseJsonResponse(text) : text
}

/**
 * JSON 响应解析,容错处理 markdown code block
 */
function parseJsonResponse(text: string): any {
  let jsonStr = text.trim()

  // 提取 markdown code block
  const codeMatch = jsonStr.match(/```(?:json)?\s*([\s\S]*?)```/)
  if (codeMatch) jsonStr = codeMatch[1].trim()

  try {
    return JSON.parse(jsonStr)
  } catch {
    // 尝试找到第一个 { ... } 块
    const braceMatch = jsonStr.match(/\{[\s\S]*\}/)
    if (braceMatch) {
      try {
        return JSON.parse(braceMatch[0])
      } catch {
        // fall through
      }
    }
    throw new Error(`Failed to parse JSON: ${text.slice(0, 200)}`)
  }
}
