import { AIAnalysis, Product, AxisConfig, QuadrantData } from './types'

export interface AnalyzeInput {
  categoryName: string
  axisConfig: AxisConfig
  quadrantData: QuadrantData
  emptyQuadrants: string[]
  allProducts: Product[]
}

export async function analyze(input: AnalyzeInput): Promise<AIAnalysis> {
  const response = await fetch('/api/analyze', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  })

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: '分析失敗' }))
    throw new Error(error.error || `HTTP ${response.status}`)
  }

  return response.json()
}
