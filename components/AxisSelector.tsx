'use client'

import { AxisConfig, QuadrantThreshold, DataRange } from '@/lib/types'

interface Props {
  columns: string[]
  axisConfig: AxisConfig
  threshold: QuadrantThreshold
  dataRange: DataRange
  onAxisChange: (config: AxisConfig) => void
  onThresholdChange: (threshold: QuadrantThreshold) => void
}

export default function AxisSelector({ columns, axisConfig, threshold, dataRange, onAxisChange, onThresholdChange }: Props) {
  const xStep = (dataRange.xMax - dataRange.xMin) <= 10 ? 0.1 : 1
  const yStep = (dataRange.yMax - dataRange.yMin) <= 10 ? 0.1 : 1

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <span className="text-xs font-semibold text-blue-600 bg-blue-50 rounded px-1.5 py-0.5">03</span>
        <h2 className="text-sm font-semibold text-gray-700">分析維度</h2>
      </div>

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
        <p className="text-xs text-gray-500">象限分界線</p>
        <div className="space-y-2">
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs text-gray-400">X 軸分界</label>
              <span className="text-xs text-gray-400">範圍 {dataRange.xMin}–{dataRange.xMax}</span>
            </div>
            <div className="flex items-center gap-1">
              <input
                type="range"
                min={dataRange.xMin}
                max={dataRange.xMax}
                step={xStep}
                value={threshold.x}
                onChange={e => onThresholdChange({ ...threshold, x: parseFloat(e.target.value) })}
                className="flex-1 accent-blue-600"
              />
              <input
                type="number"
                min={dataRange.xMin}
                max={dataRange.xMax}
                step={xStep}
                value={threshold.x}
                onChange={e => {
                  const v = parseFloat(e.target.value)
                  if (!isNaN(v) && v >= dataRange.xMin && v <= dataRange.xMax)
                    onThresholdChange({ ...threshold, x: v })
                }}
                className="w-14 text-xs border border-gray-200 rounded px-1 py-0.5 text-center"
              />
            </div>
          </div>
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs text-gray-400">Y 軸分界</label>
              <span className="text-xs text-gray-400">範圍 {dataRange.yMin}–{dataRange.yMax}</span>
            </div>
            <div className="flex items-center gap-1">
              <input
                type="range"
                min={dataRange.yMin}
                max={dataRange.yMax}
                step={yStep}
                value={threshold.y}
                onChange={e => onThresholdChange({ ...threshold, y: parseFloat(e.target.value) })}
                className="flex-1 accent-blue-600"
              />
              <input
                type="number"
                min={dataRange.yMin}
                max={dataRange.yMax}
                step={yStep}
                value={threshold.y}
                onChange={e => {
                  const v = parseFloat(e.target.value)
                  if (!isNaN(v) && v >= dataRange.yMin && v <= dataRange.yMax)
                    onThresholdChange({ ...threshold, y: v })
                }}
                className="w-14 text-xs border border-gray-200 rounded px-1 py-0.5 text-center"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
