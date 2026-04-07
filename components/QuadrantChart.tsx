'use client'

import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  ResponsiveContainer,
  Cell,
} from 'recharts'
import { Product, AxisConfig, QuadrantThreshold } from '@/lib/types'

interface Props {
  products: Product[]
  axisConfig: AxisConfig
  threshold: QuadrantThreshold
}

const QUADRANT_COLORS = {
  topLeft: '#FCA5A5',
  topRight: '#86EFAC',
  bottomLeft: '#FDE68A',
  bottomRight: '#BFDBFE',
}

function getQuadrant(x: number, y: number, threshold: QuadrantThreshold) {
  const isHighX = x >= threshold.x
  const isHighY = y >= threshold.y
  if (isHighY && !isHighX) return 'topLeft'
  if (isHighY && isHighX) return 'topRight'
  if (!isHighY && !isHighX) return 'bottomLeft'
  return 'bottomRight'
}

interface TooltipProps {
  active?: boolean
  payload?: Array<{ payload: { name: string; x: number; y: number } }>
}

function CustomTooltip({ active, payload }: TooltipProps) {
  if (!active || !payload?.length) return null
  const d = payload[0].payload
  return (
    <div className="bg-white border border-gray-200 rounded shadow-sm px-2 py-1.5 text-xs">
      <p className="font-medium text-gray-800">{d.name}</p>
      <p className="text-gray-500">X: {d.x} / Y: {d.y}</p>
    </div>
  )
}

function QuadrantBackground({ threshold, domain }: {
  threshold: QuadrantThreshold
  domain: { x: [number, number]; y: [number, number] }
}) {
  // Renders background colors via SVG absolute rects (injected via foreignObject workaround)
  // We use colored scatter points instead to avoid SVG coordinate complexity
  return null
}

export default function QuadrantChart({ products, axisConfig, threshold }: Props) {
  const data = products.map(p => ({
    name: p.name,
    x: Number(p[axisConfig.xAxis]) || 0,
    y: Number(p[axisConfig.yAxis]) || 0,
  }))

  const allX = data.map(d => d.x)
  const allY = data.map(d => d.y)
  // Domain expands 10% beyond data range, not clamped to 1-10
  const rawMinX = Math.min(...allX, threshold.x)
  const rawMaxX = Math.max(...allX, threshold.x)
  const rawMinY = Math.min(...allY, threshold.y)
  const rawMaxY = Math.max(...allY, threshold.y)
  const padX = (rawMaxX - rawMinX) * 0.12 || 1
  const padY = (rawMaxY - rawMinY) * 0.12 || 1
  const minX = Math.floor(rawMinX - padX)
  const maxX = Math.ceil(rawMaxX + padX)
  const minY = Math.floor(rawMinY - padY)
  const maxY = Math.ceil(rawMaxY + padY)

  return (
    <div id="quadrant-chart" className="w-full h-full">
      <div className="mb-2 flex items-center gap-4 text-xs text-gray-500">
        <span className="flex items-center gap-1"><span className="inline-block w-3 h-3 rounded-full bg-red-300"></span>高{axisConfig.yAxis}·低{axisConfig.xAxis}</span>
        <span className="flex items-center gap-1"><span className="inline-block w-3 h-3 rounded-full bg-green-300"></span>高{axisConfig.yAxis}·高{axisConfig.xAxis}</span>
        <span className="flex items-center gap-1"><span className="inline-block w-3 h-3 rounded-full bg-yellow-300"></span>低{axisConfig.yAxis}·低{axisConfig.xAxis}</span>
        <span className="flex items-center gap-1"><span className="inline-block w-3 h-3 rounded-full bg-blue-200"></span>低{axisConfig.yAxis}·高{axisConfig.xAxis}</span>
      </div>

      <ResponsiveContainer width="100%" height={380}>
        <ScatterChart margin={{ top: 10, right: 20, bottom: 20, left: 10 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis
            type="number"
            dataKey="x"
            name={axisConfig.xAxis}
            domain={[minX, maxX]}
            label={{ value: axisConfig.xAxis, position: 'insideBottom', offset: -10, fontSize: 12 }}
            tick={{ fontSize: 11 }}
          />
          <YAxis
            type="number"
            dataKey="y"
            name={axisConfig.yAxis}
            domain={[minY, maxY]}
            label={{ value: axisConfig.yAxis, angle: -90, position: 'insideLeft', offset: 10, fontSize: 12 }}
            tick={{ fontSize: 11 }}
          />
          <Tooltip content={<CustomTooltip />} />
          <ReferenceLine x={threshold.x} stroke="#6B7280" strokeDasharray="4 4" strokeWidth={1.5} />
          <ReferenceLine y={threshold.y} stroke="#6B7280" strokeDasharray="4 4" strokeWidth={1.5} />
          <Scatter data={data} isAnimationActive={false} shape={(props: { cx?: number; cy?: number; fill?: string }) => {
            const { cx = 0, cy = 0, fill = '#888' } = props
            return <circle cx={cx} cy={cy} r={8} fill={fill} fillOpacity={0.85} stroke="white" strokeWidth={1.5} />
          }}>
            {data.map((entry, idx) => {
              const q = getQuadrant(entry.x, entry.y, threshold)
              const colorMap = {
                topLeft: '#ef4444',
                topRight: '#22c55e',
                bottomLeft: '#eab308',
                bottomRight: '#3b82f6',
              }
              return <Cell key={idx} fill={colorMap[q]} />
            })}
          </Scatter>
        </ScatterChart>
      </ResponsiveContainer>

      {/* Product labels overlay — rendered as separate list below chart */}
      <div className="mt-2 flex flex-wrap gap-1">
        {data.map((d, idx) => {
          const q = getQuadrant(d.x, d.y, threshold)
          const bgMap = {
            topLeft: 'bg-red-100 text-red-700',
            topRight: 'bg-green-100 text-green-700',
            bottomLeft: 'bg-yellow-100 text-yellow-700',
            bottomRight: 'bg-blue-100 text-blue-700',
          }
          return (
            <span key={idx} className={`text-xs px-1.5 py-0.5 rounded-full ${bgMap[q]}`}>
              {d.name}
            </span>
          )
        })}
      </div>
    </div>
  )
}
