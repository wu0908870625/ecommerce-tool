'use client'

import { useRef, useState } from 'react'
import { Product, ColumnMeta } from '@/lib/types'
import { parseCSVFile } from '@/lib/csv-parser'

interface Props {
  products: Product[]
  columns: string[]           // metric columns only (for table)
  columnMeta: ColumnMeta[]    // all numeric columns (for toggle UI)
  onAdd: () => void
  onUpdate: (id: string, field: string, value: string | number) => void
  onDelete: (id: string) => void
  onCSVLoad: (products: Product[], columnMetas: ColumnMeta[]) => void
  onToggleColumn: (key: string) => void
}

export default function DataInput({
  products, columns, columnMeta, onAdd, onUpdate, onDelete, onCSVLoad, onToggleColumn,
}: Props) {
  const fileRef = useRef<HTMLInputElement>(null)
  const [dragOver, setDragOver] = useState(false)
  const [csvError, setCsvError] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false)

  const handleFile = async (file: File) => {
    setUploading(true)
    setCsvError(null)
    const result = await parseCSVFile(file)
    setUploading(false)
    if (result.error) {
      setCsvError(result.error)
    } else {
      onCSVLoad(result.products, result.columnMetas)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files[0]
    if (file?.name.endsWith('.csv')) handleFile(file)
  }

  // Show column toggle section when CSV has been imported (more columns than default 2)
  const showColumnToggles = columnMeta.length > 2

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-blue-600 bg-blue-50 rounded px-1.5 py-0.5">02</span>
          <h2 className="text-sm font-semibold text-gray-700">商品數據</h2>
        </div>
        <span className="text-xs text-gray-400">{products.length}/50</span>
      </div>

      {/* Product table — shows only metric columns */}
      <div className="overflow-x-auto">
        <table className="w-full text-xs border-collapse">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200">
              <th className="text-left px-2 py-1.5 font-medium text-gray-600 min-w-[60px]">名稱</th>
              {columns.map(col => (
                <th key={col} className="text-left px-2 py-1.5 font-medium text-gray-600 whitespace-nowrap">{col}</th>
              ))}
              <th className="w-6"></th>
            </tr>
          </thead>
          <tbody>
            {products.map((product, idx) => (
              <tr key={product.id} className={idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                <td className="px-2 py-1">
                  <input
                    value={product.name}
                    onChange={e => onUpdate(product.id, 'name', e.target.value)}
                    className="w-full text-xs bg-transparent focus:outline-none focus:bg-blue-50 rounded px-1"
                    placeholder="商品名稱"
                  />
                </td>
                {columns.map(col => (
                  <td key={col} className="px-2 py-1">
                    <input
                      type="number"
                      step="any"
                      value={product[col] as number ?? ''}
                      onChange={e => {
                        const v = parseFloat(e.target.value)
                        if (!isNaN(v)) onUpdate(product.id, col, v)
                      }}
                      className="w-16 text-xs bg-transparent focus:outline-none focus:bg-blue-50 rounded px-1 text-center"
                    />
                  </td>
                ))}
                <td className="px-1 py-1 text-center">
                  <button
                    onClick={() => onDelete(product.id)}
                    className="text-gray-300 hover:text-red-500 transition-colors leading-none"
                    title="刪除"
                  >
                    ×
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <button
        onClick={onAdd}
        disabled={products.length >= 50}
        className="w-full py-1.5 text-xs border border-dashed border-gray-300 text-gray-500 rounded hover:border-blue-400 hover:text-blue-600 transition-colors disabled:opacity-40"
      >
        + 新增商品
      </button>

      {/* CSV upload */}
      <div
        onDragOver={e => { e.preventDefault(); setDragOver(true) }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        onClick={() => fileRef.current?.click()}
        className={`border-2 border-dashed rounded-md px-4 py-3 text-center cursor-pointer transition-colors ${
          dragOver ? 'border-blue-400 bg-blue-50' : 'border-gray-200 hover:border-gray-300'
        }`}
      >
        <input
          ref={fileRef}
          type="file"
          accept=".csv"
          className="hidden"
          onChange={e => e.target.files?.[0] && handleFile(e.target.files[0])}
        />
        {uploading ? (
          <p className="text-xs text-blue-600">讀取中...</p>
        ) : (
          <p className="text-xs text-gray-400">
            拖曳或點擊上傳 CSV<br/>
            <span className="text-gray-300">支援 UTF-8 / Big5 編碼</span>
          </p>
        )}
      </div>

      {csvError && (
        <p className="text-xs text-red-500 bg-red-50 px-2 py-1.5 rounded">{csvError}</p>
      )}

      {/* Column classification — only shown when CSV has multiple columns */}
      {showColumnToggles && (
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-gray-600">欄位設定</p>
            <p className="text-xs text-gray-400">選擇分析維度</p>
          </div>
          <div className="space-y-1">
            {columnMeta.map(cm => (
              <button
                key={cm.key}
                onClick={() => onToggleColumn(cm.key)}
                className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded text-xs transition-colors ${
                  cm.isMetric
                    ? 'bg-blue-50 border border-blue-200 text-blue-700'
                    : 'bg-gray-50 border border-gray-200 text-gray-400'
                }`}
              >
                <span className="font-medium truncate">{cm.key}</span>
                <span className={`text-xs shrink-0 ml-2 ${cm.isMetric ? 'text-blue-500' : 'text-gray-300'}`}>
                  {cm.isMetric ? '✓ 分析維度' : '識別欄位'}
                </span>
              </button>
            ))}
          </div>
          <p className="text-xs text-gray-400">
            至少需選 2 個分析維度。識別欄位（ID、日期等）不會進入 AI 分析。
          </p>
        </div>
      )}
    </div>
  )
}
