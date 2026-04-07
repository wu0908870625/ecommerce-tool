'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import { Product, AxisConfig, QuadrantThreshold, AIAnalysis, QuadrantState, ColumnMeta, DataRange } from '@/lib/types'
import { generateProductId } from '@/lib/quadrant-logic'

const STORAGE_KEY = 'ecommerce-quadrant-state'

const DEFAULT_PRODUCTS: Product[] = [
  { id: generateProductId(), name: '商品 A', 銷售量: 5, 評分: 4.2 },
  { id: generateProductId(), name: '商品 B', 銷售量: 3, 評分: 3.8 },
  { id: generateProductId(), name: '商品 C', 銷售量: 4, 評分: 4.5 },
  { id: generateProductId(), name: '商品 D', 銷售量: 6, 評分: 4.0 },
]

const DEFAULT_COLUMN_META: ColumnMeta[] = [
  { key: '銷售量', isMetric: true },
  { key: '評分', isMetric: true },
]

function computeMedian(values: number[]): number {
  if (values.length === 0) return 5
  const sorted = [...values].sort((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)
  return sorted.length % 2 === 0
    ? (sorted[mid - 1] + sorted[mid]) / 2
    : sorted[mid]
}

function getNumericValues(products: Product[], col: string): number[] {
  return products.map(p => p[col]).filter(v => typeof v === 'number' && !isNaN(v as number)) as number[]
}

function loadFromStorage(): Partial<QuadrantState> {
  if (typeof window === 'undefined') return {}
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return {}
    return JSON.parse(raw)
  } catch {
    return {}
  }
}

function saveToStorage(state: Partial<QuadrantState>) {
  if (typeof window === 'undefined') return
  try {
    const { aiAnalysis, isAnalyzing, analysisError, ...rest } = state as QuadrantState
    localStorage.setItem(STORAGE_KEY, JSON.stringify(rest))
  } catch {
    // Storage full or unavailable — silently ignore
  }
}

export function useQuadrantAnalysis() {
  const [products, setProducts] = useState<Product[]>(DEFAULT_PRODUCTS)
  const [columnMeta, setColumnMeta] = useState<ColumnMeta[]>(DEFAULT_COLUMN_META)
  const [axisConfig, setAxisConfigRaw] = useState<AxisConfig>({ xAxis: '評分', yAxis: '銷售量' })
  const [threshold, setThreshold] = useState<QuadrantThreshold>({ x: 5.0, y: 5.0 })
  const [categoryName, setCategoryName] = useState('3C 電子')
  const [aiAnalysis, setAiAnalysis] = useState<AIAnalysis | null>(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [analysisError, setAnalysisError] = useState<string | null>(null)
  const [hydrated, setHydrated] = useState(false)

  // Derived: metric columns only (what axis selectors and AI see)
  const metricColumns = useMemo(
    () => columnMeta.filter(c => c.isMetric).map(c => c.key),
    [columnMeta]
  )

  // All numeric columns (for the toggle UI)
  const allNumericColumns = useMemo(
    () => columnMeta.map(c => c.key),
    [columnMeta]
  )

  // Data range for current axes (drives slider min/max)
  const dataRange: DataRange = useMemo(() => {
    const xVals = getNumericValues(products, axisConfig.xAxis)
    const yVals = getNumericValues(products, axisConfig.yAxis)
    return {
      xMin: xVals.length ? Math.floor(Math.min(...xVals)) : 0,
      xMax: xVals.length ? Math.ceil(Math.max(...xVals)) : 10,
      yMin: yVals.length ? Math.floor(Math.min(...yVals)) : 0,
      yMax: yVals.length ? Math.ceil(Math.max(...yVals)) : 10,
    }
  }, [products, axisConfig])

  // Restore from localStorage on mount
  useEffect(() => {
    const saved = loadFromStorage()
    if (saved.products && saved.products.length > 0) {
      setProducts(saved.products)
    }
    if (saved.columnMeta && saved.columnMeta.length > 0) {
      setColumnMeta(saved.columnMeta)
    }
    if (saved.axisConfig) setAxisConfigRaw(saved.axisConfig)
    if (saved.threshold) setThreshold(saved.threshold)
    if (saved.categoryName) setCategoryName(saved.categoryName)
    setHydrated(true)
  }, [])

  // Auto-save on change
  useEffect(() => {
    if (!hydrated) return
    saveToStorage({ products, columns: metricColumns, columnMeta, axisConfig, threshold, categoryName } as QuadrantState)
  }, [products, columnMeta, metricColumns, axisConfig, threshold, categoryName, hydrated])

  // Axis change: clear old analysis
  const setAxisConfig = useCallback((newConfig: AxisConfig) => {
    setAxisConfigRaw(newConfig)
    setAiAnalysis(null)
  }, [])

  const addProduct = useCallback(() => {
    if (products.length >= 50) return
    const newProduct: Product = { id: generateProductId(), name: `商品 ${products.length + 1}` }
    metricColumns.forEach(col => { newProduct[col] = 5 })
    setProducts(prev => [...prev, newProduct])
    setAiAnalysis(null)
  }, [products.length, metricColumns])

  const updateProduct = useCallback((id: string, field: string, value: string | number) => {
    setProducts(prev =>
      prev.map(p => p.id === id ? { ...p, [field]: value } : p)
    )
    setAiAnalysis(null)
  }, [])

  const deleteProduct = useCallback((id: string) => {
    setProducts(prev => prev.filter(p => p.id !== id))
    setAiAnalysis(null)
  }, [])

  const toggleColumnMetric = useCallback((key: string) => {
    setColumnMeta(prev => {
      const updated = prev.map(c => c.key === key ? { ...c, isMetric: !c.isMetric } : c)
      // Always keep at least 2 metric columns
      const metricsAfter = updated.filter(c => c.isMetric)
      if (metricsAfter.length < 2) return prev
      return updated
    })
    setAiAnalysis(null)
  }, [])

  const setProductsAndColumns = useCallback((newProducts: Product[], newColumnMetas: ColumnMeta[]) => {
    setProducts(newProducts)
    setColumnMeta(newColumnMetas)

    const metrics = newColumnMetas.filter(c => c.isMetric).map(c => c.key)
    if (metrics.length >= 2) {
      setAxisConfigRaw({ xAxis: metrics[0], yAxis: metrics[1] })
      // Auto-set threshold to median of each axis column
      const xVals = getNumericValues(newProducts, metrics[0])
      const yVals = getNumericValues(newProducts, metrics[1])
      setThreshold({
        x: Math.round(computeMedian(xVals) * 10) / 10,
        y: Math.round(computeMedian(yVals) * 10) / 10,
      })
    }
    setAiAnalysis(null)
  }, [])

  const runAnalysis = useCallback(async () => {
    if (isAnalyzing || products.length < 4) return
    setIsAnalyzing(true)
    setAnalysisError(null)

    const { classifyProducts, getEmptyQuadrants } = await import('@/lib/quadrant-logic')
    const { analyze } = await import('@/lib/ai-service')

    const quadrantData = classifyProducts(products, axisConfig, threshold)
    const emptyQuadrants = getEmptyQuadrants(quadrantData)

    // Only pass metric columns to AI — strip identifier columns
    const filteredProducts = products.map(p => {
      const filtered: Product = { id: p.id, name: p.name }
      metricColumns.forEach(col => { filtered[col] = p[col] })
      return filtered
    })

    try {
      const result = await analyze({
        categoryName,
        axisConfig,
        quadrantData: {
          topLeft: quadrantData.topLeft.map(p => ({ ...p, ...Object.fromEntries(metricColumns.map(c => [c, p[c]])) })),
          topRight: quadrantData.topRight.map(p => ({ ...p, ...Object.fromEntries(metricColumns.map(c => [c, p[c]])) })),
          bottomLeft: quadrantData.bottomLeft.map(p => ({ ...p, ...Object.fromEntries(metricColumns.map(c => [c, p[c]])) })),
          bottomRight: quadrantData.bottomRight.map(p => ({ ...p, ...Object.fromEntries(metricColumns.map(c => [c, p[c]])) })),
        },
        emptyQuadrants,
        allProducts: filteredProducts,
      })
      setAiAnalysis(result)
    } catch (err) {
      setAnalysisError(err instanceof Error ? err.message : '分析失敗，請重試')
    } finally {
      setIsAnalyzing(false)
    }
  }, [isAnalyzing, products, axisConfig, threshold, categoryName, metricColumns])

  return {
    products,
    columns: metricColumns,
    columnMeta,
    allNumericColumns,
    dataRange,
    axisConfig,
    setAxisConfig,
    threshold,
    setThreshold,
    categoryName,
    setCategoryName,
    aiAnalysis,
    isAnalyzing,
    analysisError,
    addProduct,
    updateProduct,
    deleteProduct,
    toggleColumnMetric,
    setProductsAndColumns,
    runAnalysis,
  }
}
