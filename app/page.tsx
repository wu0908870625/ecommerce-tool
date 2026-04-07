'use client'

import { useQuadrantAnalysis } from '@/hooks/useQuadrantAnalysis'
import CategoryTemplates from '@/components/CategoryTemplates'
import DataInput from '@/components/DataInput'
import AxisSelector from '@/components/AxisSelector'
import QuadrantChart from '@/components/QuadrantChart'
import AIAnalysis from '@/components/AIAnalysis'
import PDFExport from '@/components/PDFExport'

export default function Home() {
  const {
    products,
    columns,
    columnMeta,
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
  } = useQuadrantAnalysis()

  return (
    <div className="flex flex-col min-h-screen">
      {/* Header */}
      <header className="bg-blue-600 text-white px-6 py-3 flex items-center justify-between shadow-sm flex-shrink-0">
        <h1 className="text-base font-semibold tracking-tight">台灣電商選品分析工具</h1>
        <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-sm font-medium select-none">
          PM
        </div>
      </header>

      {/* Main content */}
      <main className="flex flex-col md:flex-row flex-1 overflow-auto md:overflow-hidden">
        {/* Left sidebar */}
        <aside className="w-full md:w-72 md:flex-shrink-0 bg-white border-b md:border-b-0 md:border-r border-gray-200 md:overflow-y-auto p-4 space-y-5">
          <CategoryTemplates
            categoryName={categoryName}
            onCategoryChange={setCategoryName}
            onTemplateSelect={setAxisConfig}
          />

          <hr className="border-gray-100" />

          <DataInput
            products={products}
            columns={columns}
            columnMeta={columnMeta}
            onAdd={addProduct}
            onUpdate={updateProduct}
            onDelete={deleteProduct}
            onCSVLoad={setProductsAndColumns}
            onToggleColumn={toggleColumnMetric}
          />

          <hr className="border-gray-100" />

          <AxisSelector
            columns={columns}
            axisConfig={axisConfig}
            threshold={threshold}
            dataRange={dataRange}
            onAxisChange={setAxisConfig}
            onThresholdChange={setThreshold}
          />
        </aside>

        {/* Main area */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4 md:space-y-6">
          {/* Chart section */}
          <div className="bg-white rounded-lg border border-gray-200 p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-gray-700">
                選品象限圖
                <span className="ml-2 text-xs text-gray-400 font-normal">
                  {axisConfig.xAxis} × {axisConfig.yAxis}
                </span>
              </h2>
              <PDFExport
                categoryName={categoryName}
                axisConfig={axisConfig}
                products={products}
                analysis={aiAnalysis}
              />
            </div>

            {products.length >= 4 ? (
              <QuadrantChart
                products={products}
                axisConfig={axisConfig}
                threshold={threshold}
              />
            ) : (
              <div className="flex items-center justify-center h-64 text-gray-400 text-sm">
                至少需要 4 個商品才能顯示象限圖
              </div>
            )}
          </div>

          {/* AI Analysis section */}
          <div className="bg-white rounded-lg border border-gray-200 p-5">
            <AIAnalysis
              analysis={aiAnalysis}
              isLoading={isAnalyzing}
              error={analysisError}
              onGenerate={runAnalysis}
              hasEnoughProducts={products.length >= 4}
            />
          </div>
        </div>
      </main>
    </div>
  )
}
