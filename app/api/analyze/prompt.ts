import { AxisConfig, QuadrantData, Product } from '@/lib/types'

const QUADRANT_NAMES = {
  topLeft: '左上象限',
  topRight: '右上象限',
  bottomLeft: '左下象限',
  bottomRight: '右下象限',
}

export function buildSystemPrompt(): string {
  return '你是台灣電商市場分析師，請用繁體中文回答，語氣專業簡潔。直接回傳 JSON，不要有任何前言或後語。'
}

export function buildUserPrompt(
  categoryName: string,
  axisConfig: AxisConfig,
  quadrantData: QuadrantData,
  emptyQuadrants: string[],
  allProducts: Product[]
): string {
  const formatProducts = (products: Product[]) =>
    products.map(p => `  - ${p.name}（X軸${axisConfig.xAxis}:${p[axisConfig.xAxis]}, Y軸${axisConfig.yAxis}:${p[axisConfig.yAxis]}）`).join('\n')

  const quadrantSummary = Object.entries(quadrantData)
    .map(([key, products]) => {
      const name = QUADRANT_NAMES[key as keyof typeof QUADRANT_NAMES]
      const isEmpty = products.length === 0
      return `${name}（高${key.includes('top') ? axisConfig.yAxis : `低${axisConfig.yAxis}`}・${key.includes('Right') ? `高${axisConfig.xAxis}` : `低${axisConfig.xAxis}`}）：${isEmpty ? '【市場缺口】' : `\n${formatProducts(products)}`}`
    })
    .join('\n\n')

  return `品類：${categoryName}
X軸維度：${axisConfig.xAxis}（1-10分）
Y軸維度：${axisConfig.yAxis}（1-10分）
市場缺口象限：${emptyQuadrants.length > 0 ? emptyQuadrants.map(q => QUADRANT_NAMES[q as keyof typeof QUADRANT_NAMES]).join('、') : '無'}

象限分佈：
${quadrantSummary}

請以下列 JSON 格式回傳分析結果：
{
  "marketOverview": "市場概況摘要（2-3句）",
  "quadrantAnalysis": {
    "topLeft": "左上象限分析（1-2句）",
    "topRight": "右上象限分析（1-2句）",
    "bottomLeft": "左下象限分析（1-2句）",
    "bottomRight": "右下象限分析（1-2句）"
  },
  "marketGaps": "市場缺口說明（1-2句，若無缺口則說明整體市場飽和度）",
  "recommendations": ["選品建議1", "選品建議2", "選品建議3"]
}`
}
