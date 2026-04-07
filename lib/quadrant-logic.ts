import { Product, QuadrantData, QuadrantThreshold, AxisConfig } from './types'

export function classifyProducts(
  products: Product[],
  axisConfig: AxisConfig,
  threshold: QuadrantThreshold
): QuadrantData {
  const result: QuadrantData = {
    topLeft: [],
    topRight: [],
    bottomLeft: [],
    bottomRight: [],
  }

  for (const product of products) {
    const x = Number(product[axisConfig.xAxis]) || 0
    const y = Number(product[axisConfig.yAxis]) || 0

    const isHighX = x >= threshold.x
    const isHighY = y >= threshold.y

    if (isHighY && !isHighX) result.topLeft.push(product)
    else if (isHighY && isHighX) result.topRight.push(product)
    else if (!isHighY && !isHighX) result.bottomLeft.push(product)
    else result.bottomRight.push(product)
  }

  return result
}

export function getEmptyQuadrants(data: QuadrantData): string[] {
  const empty: string[] = []
  if (data.topLeft.length === 0) empty.push('topLeft')
  if (data.topRight.length === 0) empty.push('topRight')
  if (data.bottomLeft.length === 0) empty.push('bottomLeft')
  if (data.bottomRight.length === 0) empty.push('bottomRight')
  return empty
}

export function getQuadrantLabel(
  quadrant: 'topLeft' | 'topRight' | 'bottomLeft' | 'bottomRight',
  axisConfig: AxisConfig
): string {
  const labels = {
    topLeft: `高${axisConfig.yAxis}・低${axisConfig.xAxis}`,
    topRight: `高${axisConfig.yAxis}・高${axisConfig.xAxis}`,
    bottomLeft: `低${axisConfig.yAxis}・低${axisConfig.xAxis}`,
    bottomRight: `低${axisConfig.yAxis}・高${axisConfig.xAxis}`,
  }
  return labels[quadrant]
}

export function generateProductId(): string {
  return Math.random().toString(36).slice(2, 9)
}
