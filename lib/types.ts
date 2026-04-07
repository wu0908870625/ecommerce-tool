export interface Product {
  id: string
  name: string
  [key: string]: string | number
}

export interface AxisConfig {
  xAxis: string
  yAxis: string
}

export interface QuadrantThreshold {
  x: number
  y: number
}

export interface QuadrantData {
  topLeft: Product[]    // 高Y 低X
  topRight: Product[]   // 高Y 高X
  bottomLeft: Product[] // 低Y 低X
  bottomRight: Product[] // 低Y 高X
}

export interface AIAnalysis {
  marketOverview: string
  quadrantAnalysis: {
    topLeft: string
    topRight: string
    bottomLeft: string
    bottomRight: string
  }
  marketGaps: string
  recommendations: string[]
}

export interface CategoryTemplate {
  category: string
  templates: Array<{
    xAxis: string
    yAxis: string
    label: string
  }>
}

export interface QuadrantState {
  products: Product[]
  columns: string[]
  axisConfig: AxisConfig
  threshold: QuadrantThreshold
  categoryName: string
  aiAnalysis: AIAnalysis | null
  isAnalyzing: boolean
  analysisError: string | null
}
