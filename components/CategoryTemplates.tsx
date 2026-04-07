'use client'

import { CATEGORY_TEMPLATES } from '@/lib/category-templates'
import { AxisConfig } from '@/lib/types'

interface Props {
  categoryName: string
  onCategoryChange: (name: string) => void
  onTemplateSelect: (axisConfig: AxisConfig) => void
}

export default function CategoryTemplates({ categoryName, onCategoryChange, onTemplateSelect }: Props) {
  const currentCategory = CATEGORY_TEMPLATES.find(t => t.category === categoryName)

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <span className="text-xs font-semibold text-blue-600 bg-blue-50 rounded px-1.5 py-0.5">01</span>
        <label className="text-sm font-semibold text-gray-700">品類</label>
      </div>
      <select
        value={categoryName}
        onChange={e => onCategoryChange(e.target.value)}
        className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
      >
        {CATEGORY_TEMPLATES.map(t => (
          <option key={t.category} value={t.category}>{t.category}</option>
        ))}
      </select>

      {currentCategory && (
        <div className="space-y-1">
          <p className="text-xs text-gray-500">選擇維度模板：</p>
          <div className="flex flex-col gap-1">
            {currentCategory.templates.map(tmpl => (
              <button
                key={tmpl.label}
                onClick={() => onTemplateSelect({ xAxis: tmpl.xAxis, yAxis: tmpl.yAxis })}
                className="text-left text-xs px-2 py-1.5 rounded bg-blue-50 hover:bg-blue-100 text-blue-700 transition-colors"
              >
                {tmpl.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
