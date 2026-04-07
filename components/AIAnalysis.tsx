'use client'

import { AIAnalysis as AIAnalysisType } from '@/lib/types'

interface Props {
  analysis: AIAnalysisType | null
  isLoading: boolean
  error: string | null
  onGenerate: () => void
  hasEnoughProducts: boolean
}

function Skeleton() {
  return (
    <div className="grid grid-cols-3 gap-4 animate-pulse">
      {[0, 1, 2].map(i => (
        <div key={i} className="space-y-2">
          <div className="h-4 bg-gray-200 rounded w-1/2"></div>
          <div className="h-3 bg-gray-100 rounded"></div>
          <div className="h-3 bg-gray-100 rounded w-4/5"></div>
          <div className="h-3 bg-gray-100 rounded w-3/5"></div>
        </div>
      ))}
    </div>
  )
}

export default function AIAnalysis({ analysis, isLoading, error, onGenerate, hasEnoughProducts }: Props) {
  return (
    <div className="border-t border-gray-100 pt-4">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-sm font-semibold text-gray-700">AI 分析</h2>
        <button
          onClick={onGenerate}
          disabled={isLoading || !hasEnoughProducts}
          className="px-4 py-1.5 text-xs font-medium bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isLoading ? '分析中...' : '產生分析'}
        </button>
      </div>

      {!hasEnoughProducts && !analysis && !isLoading && (
        <div className="flex flex-col items-center justify-center py-8 text-center space-y-1">
          <p className="text-sm text-gray-400">至少需要 4 個商品</p>
          <p className="text-xs text-gray-300">在左側新增商品或上傳 CSV 後即可產生分析</p>
        </div>
      )}

      {hasEnoughProducts && !analysis && !isLoading && !error && (
        <div className="flex flex-col items-center justify-center py-8 text-center space-y-1">
          <p className="text-sm text-gray-500">已準備好分析</p>
          <p className="text-xs text-gray-400">按下「產生分析」讓 AI 解讀象限分佈與選品機會</p>
        </div>
      )}

      {isLoading && <Skeleton />}

      {error && (
        <div className="bg-red-50 border border-red-100 rounded p-3 text-xs text-red-600">
          {error}
        </div>
      )}

      {analysis && !isLoading && (
        <div className="grid grid-cols-3 gap-4 text-xs text-gray-700">
          <div className="col-span-3 bg-gray-50 rounded-md p-3">
            <h3 className="font-semibold text-gray-800 mb-1">市場概況</h3>
            <p className="leading-relaxed">{analysis.marketOverview}</p>
          </div>

          <div className="bg-white border border-gray-100 rounded-md p-3">
            <h3 className="font-semibold text-gray-800 mb-1">象限分析</h3>
            <div className="space-y-2">
              <div>
                <span className="text-red-600 font-medium">左上：</span>
                <span>{analysis.quadrantAnalysis.topLeft}</span>
              </div>
              <div>
                <span className="text-green-600 font-medium">右上：</span>
                <span>{analysis.quadrantAnalysis.topRight}</span>
              </div>
              <div>
                <span className="text-yellow-600 font-medium">左下：</span>
                <span>{analysis.quadrantAnalysis.bottomLeft}</span>
              </div>
              <div>
                <span className="text-blue-600 font-medium">右下：</span>
                <span>{analysis.quadrantAnalysis.bottomRight}</span>
              </div>
            </div>
          </div>

          <div className="bg-white border border-gray-100 rounded-md p-3">
            <h3 className="font-semibold text-gray-800 mb-1">市場缺口</h3>
            <p className="leading-relaxed">{analysis.marketGaps}</p>
          </div>

          <div className="bg-white border border-gray-100 rounded-md p-3">
            <h3 className="font-semibold text-gray-800 mb-1">選品建議</h3>
            <ol className="list-decimal list-inside space-y-1">
              {analysis.recommendations.map((rec, i) => (
                <li key={i} className="leading-relaxed">{rec}</li>
              ))}
            </ol>
          </div>
        </div>
      )}
    </div>
  )
}
