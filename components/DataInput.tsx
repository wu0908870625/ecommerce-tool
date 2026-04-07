'use client'

import { useRef, useState } from 'react'
import { Product } from '@/lib/types'
import { parseCSVFile } from '@/lib/csv-parser'

interface Props {
  products: Product[]
  columns: string[]
  onAdd: () => void
  onUpdate: (id: string, field: string, value: string | number) => void
  onDelete: (id: string) => void
  onCSVLoad: (products: Product[], columns: string[]) => void
}

export default function DataInput({ products, columns, onAdd, onUpdate, onDelete, onCSVLoad }: Props) {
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
      onCSVLoad(result.products, result.columns)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files[0]
    if (file?.name.endsWith('.csv')) handleFile(file)
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-gray-700">商品數據</h2>
        <span className="text-xs text-gray-400">{products.length}/50</span>
      </div>

      {/* Product table */}
      <div className="overflow-x-auto">
        <table className="w-full text-xs border-collapse">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200">
              <th className="text-left px-2 py-1.5 font-medium text-gray-600">名稱</th>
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
                      min="1"
                      max="10"
                      step="0.1"
                      value={product[col] as number ?? ''}
                      onChange={e => {
                        const v = parseFloat(e.target.value)
                        if (!isNaN(v) && v >= 1 && v <= 10) onUpdate(product.id, col, v)
                      }}
                      className="w-14 text-xs bg-transparent focus:outline-none focus:bg-blue-50 rounded px-1 text-center"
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
    </div>
  )
}
