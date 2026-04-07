'use client'

import { AxisConfig, QuadrantThreshold } from '@/lib/types'

interface Props {
  columns: string[]
  axisConfig: AxisConfig
  threshold: QuadrantThreshold
  onAxisChange: (config: AxisConfig) => void
  onThresholdChange: (threshold: QuadrantThreshold) => void
}

export default function AxisSelector({ columns, axisConfig, threshold, onAxisChange, onThresholdChange }: Props) {
  return (
    <div className="space-y-3">
      <h2 className="text-sm font-semibold text-gray-700">分析維度</h2>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="block text-xs text-gray-500 mb-1">X 軸</label>
          <select
            value={axisConfig.xAxis}
            onChange={e => onAxisChange({ ...axisConfig, xAxis: e.target.value })}
            className="w-full border border-gray-300 rounded px-2 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
          >
            {columns.map(col => (
              <option key={col} value={col}>{col}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs text-gray-500 mb-1">Y 軸</label>
          <select
            value={axisConfig.yAxis}
            onChange={e => onAxisChange({ ...axisConfig, yAxis: e.target.value })}
            className="w-full border border-gray-300 rounded px-2 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
          >
            {columns.map(col => (
              <option key={col} value={col}>{col}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="space-y-2">
        <p className="text-xs text-gray-500">象限分界線（預設 5.0）</p>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-xs text-gray-400 mb-1">X 軸分界</label>
            <div className="flex items-center gap-1">
              <input
                type="range"
                min="1"
                max="10"
                step="0.5"
                value={threshold.x}
                onChange={e => onThresholdChange({ ...threshold, x: parseFloat(e.target.value) })}
                className="flex-1 accent-blue-600"
              />
              <input
                type="number"
                min="1"
                max="10"
                step="0.5"
                value={threshold.x}
                onChange={e => {
                  const v = parseFloat(e.target.value)
                  if (!isNaN(v) && v >= 1 && v <= 10) onThresholdChange({ ...threshold, x: v })
                }}
                className="w-12 text-xs border border-gray-200 rounded px-1 py-0.5 text-center"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs text-gray-400 mb-1">Y 軸分界</label>
            <div className="flex items-center gap-1">
              <input
                type="range"
                min="1"
                max="10"
                step="0.5"
                value={threshold.y}
                onChange={e => onThresholdChange({ ...threshold, y: parseFloat(e.target.value) })}
                className="flex-1 accent-blue-600"
              />
              <input
                type="number"
                min="1"
                max="10"
                step="0.5"
                value={threshold.y}
                onChange={e => {
                  const v = parseFloat(e.target.value)
                  if (!isNaN(v) && v >= 1 && v <= 10) onThresholdChange({ ...threshold, y: v })
                }}
                className="w-12 text-xs border border-gray-200 rounded px-1 py-0.5 text-center"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
