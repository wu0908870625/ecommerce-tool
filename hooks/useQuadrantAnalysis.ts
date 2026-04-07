'use client'

import { useState, useEffect, useCallback } from 'react'
import { Product, AxisConfig, QuadrantThreshold, AIAnalysis, QuadrantState } from '@/lib/types'
import { generateProductId } from '@/lib/quadrant-logic'

const STORAGE_KEY = 'ecommerce-quadrant-state'

const DEFAULT_PRODUCTS: Product[] = [
  { id: generateProductId(), name: '商品 A', 銷售量: 5, 評分: 4.2 },
  { id: generateProductId(), name: '商品 B', 銷售量: 3, 評分: 3.8 },
  { id: generateProductId(), name: '商品 C', 銷售量: 4, 評分: 4.5 },
  { id: generateProductId(), name: '商品 D', 銷售量: 6, 評分: 4.0 },
]

const DEFAULT_COLUMNS = ['銷售量', '評分']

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
    const { aiAnalysis, isAnalyzing, analysisError, ...rest } = state
    localStorage.setItem(STORAGE_KEY, JSON.stringify(rest))
  } catch {
    // Storage full or unavailable — silently ignore
  }
}

export function useQuadrantAnalysis() {
  const [products, setProducts] = useState<Product[]>(DEFAULT_PRODUCTS)
  const [columns, setColumns] = useState<string[]>(DEFAULT_COLUMNS)
  const [axisConfig, setAxisConfig] = useState<AxisConfig>({ xAxis: '評分', yAxis: '銷售量' })
  const [threshold, setThreshold] = useState<QuadrantThreshold>({ x: 5.0, y: 5.0 })
  const [categoryName, setCategoryName] = useState('3C 電子')
  const [aiAnalysis, setAiAnalysis] = useState<AIAnalysis | null>(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [analysisError, setAnalysisError] = useState<string | null>(null)
  const [hydrated, setHydrated] = useState(false)

  // Restore from localStorage on mount
  useEffect(() => {
    const saved = loadFromStorage()
    if (saved.products && saved.products.length > 0) {
      setProducts(saved.products)
    }
    if (saved.columns && saved.columns.length > 0) {
      setColumns(saved.columns)
    }
    if (saved.axisConfig) setAxisConfig(saved.axisConfig)
    if (saved.threshold) setThreshold(saved.threshold)
    if (saved.categoryName) setCategoryName(saved.categoryName)
    setHydrated(true)
  }, [])

  // Auto-save on change
  useEffect(() => {
    if (!hydrated) return
    saveToStorage({ products, columns, axisConfig, threshold, categoryName })
  }, [products, columns, axisConfig, threshold, categoryName, hydrated])

  const addProduct = useCallback(() => {
    if (products.length >= 50) return
    const newProduct: Product = { id: generateProductId(), name: `商品 ${products.length + 1}` }
    columns.forEach(col => { newProduct[col] = 5 })
    setProducts(prev => [...prev, newProduct])
    setAiAnalysis(null)
  }, [products.length, columns])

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

  const setProductsAndColumns = useCallback((newProducts: Product[], newColumns: string[]) => {
    setProducts(newProducts)
    setColumns(newColumns)
    if (newColumns.length >= 2) {
      setAxisConfig({ xAxis: newColumns[0], yAxis: newColumns[1] })
      setThreshold({ x: 5.0, y: 5.0 })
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

    try {
      const result = await analyze({
        categoryName,
        axisConfig,
        quadrantData,
        emptyQuadrants,
        allProducts: products,
      })
      setAiAnalysis(result)
    } catch (err) {
      setAnalysisError(err instanceof Error ? err.message : '分析失敗，請重試')
    } finally {
      setIsAnalyzing(false)
    }
  }, [isAnalyzing, products, axisConfig, threshold, categoryName])

  return {
    products,
    columns,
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
    setProductsAndColumns,
    runAnalysis,
  }
}
