import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { buildSystemPrompt, buildUserPrompt } from './prompt'
import { AxisConfig, QuadrantData, Product } from '@/lib/types'

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
})

export async function POST(request: NextRequest) {
  const apiKey = process.env.ANTHROPIC_API_KEY
  if (!apiKey) {
    return NextResponse.json({ error: '未設定 ANTHROPIC_API_KEY 環境變數' }, { status: 500 })
  }
  if (!/^sk-ant-[A-Za-z0-9_-]+$/.test(apiKey)) {
    return NextResponse.json({ error: 'ANTHROPIC_API_KEY 格式錯誤，請確認已設定正確的 API Key（格式：sk-ant-...）' }, { status: 500 })
  }

  let body: {
    categoryName: string
    axisConfig: AxisConfig
    quadrantData: QuadrantData
    emptyQuadrants: string[]
    allProducts: Product[]
  }

  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: '請求格式錯誤' }, { status: 400 })
  }

  const { categoryName, axisConfig, quadrantData, emptyQuadrants, allProducts } = body

  if (!categoryName || !axisConfig?.xAxis || !axisConfig?.yAxis) {
    return NextResponse.json({ error: '缺少必要欄位' }, { status: 400 })
  }

  if (!allProducts || allProducts.length < 4) {
    return NextResponse.json({ error: '至少需要 4 個商品才能產生分析' }, { status: 400 })
  }

  // Basic prompt injection defense: strip suspicious patterns from product names
  const sanitizedProducts = allProducts.map(p => ({
    ...p,
    name: String(p.name).slice(0, 50).replace(/[<>{}\[\]]/g, ''),
  }))

  const sanitizedQuadrantData = {
    topLeft: (quadrantData.topLeft || []).map(p => sanitizedProducts.find(sp => sp.id === p.id) || p),
    topRight: (quadrantData.topRight || []).map(p => sanitizedProducts.find(sp => sp.id === p.id) || p),
    bottomLeft: (quadrantData.bottomLeft || []).map(p => sanitizedProducts.find(sp => sp.id === p.id) || p),
    bottomRight: (quadrantData.bottomRight || []).map(p => sanitizedProducts.find(sp => sp.id === p.id) || p),
  }

  try {
    const message = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 1024,
      system: buildSystemPrompt(),
      messages: [
        {
          role: 'user',
          content: buildUserPrompt(categoryName, axisConfig, sanitizedQuadrantData, emptyQuadrants, sanitizedProducts),
        },
      ],
    })

    const text = message.content[0].type === 'text' ? message.content[0].text : ''

    // Parse JSON from response
    const jsonMatch = text.match(/\{[\s\S]*\}/)
    if (!jsonMatch) {
      return NextResponse.json({ error: 'AI 回傳格式異常，請重試' }, { status: 500 })
    }

    const analysis = JSON.parse(jsonMatch[0])
    return NextResponse.json(analysis)
  } catch (err) {
    console.error('Anthropic API error:', err)
    const message = err instanceof Error ? err.message : '未知錯誤'
    return NextResponse.json({ error: `AI 分析失敗：${message}` }, { status: 500 })
  }
}
