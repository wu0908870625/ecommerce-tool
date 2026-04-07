'use client'

import { useState } from 'react'
import { AIAnalysis, Product, AxisConfig } from '@/lib/types'

interface Props {
  categoryName: string
  axisConfig: AxisConfig
  products: Product[]
  analysis: AIAnalysis | null
}

export default function PDFExport({ categoryName, axisConfig, products, analysis }: Props) {
  const [exporting, setExporting] = useState(false)

  const handleExport = async () => {
    if (exporting) return
    setExporting(true)

    try {
      const domtoimage = (await import('dom-to-image-more')).default
      const jsPDF = (await import('jspdf')).default

      const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' })
      const pageW = 297
      const pageH = 210
      const margin = 15

      // Page 1: Cover
      pdf.setFillColor(37, 99, 235)
      pdf.rect(0, 0, pageW, 40, 'F')
      pdf.setTextColor(255, 255, 255)
      pdf.setFontSize(20)
      pdf.text('選品象限分析報告', margin, 25)

      pdf.setTextColor(50, 50, 50)
      pdf.setFontSize(12)
      pdf.text(`品類：${categoryName}`, margin, 55)
      pdf.text(`X 軸：${axisConfig.xAxis}　Y 軸：${axisConfig.yAxis}`, margin, 65)
      pdf.text(`商品數量：${products.length} 項`, margin, 75)
      pdf.text(`產生日期：${new Date().toLocaleDateString('zh-TW')}`, margin, 85)

      // Page 2: Chart
      const chartEl = document.getElementById('quadrant-chart')
      if (chartEl) {
        pdf.addPage()
        pdf.setFillColor(37, 99, 235)
        pdf.rect(0, 0, pageW, 15, 'F')
        pdf.setTextColor(255, 255, 255)
        pdf.setFontSize(11)
        pdf.text('選品象限圖', margin, 10)

        const imgData = await domtoimage.toPng(chartEl, { scale: 2 })
        const imgProps = pdf.getImageProperties(imgData)
        const imgW = pageW - margin * 2
        const imgH = (imgProps.height * imgW) / imgProps.width
        pdf.addImage(imgData, 'PNG', margin, 20, imgW, Math.min(imgH, pageH - 30))
      }

      // Page 3: AI Analysis
      if (analysis) {
        pdf.addPage()
        pdf.setFillColor(37, 99, 235)
        pdf.rect(0, 0, pageW, 15, 'F')
        pdf.setTextColor(255, 255, 255)
        pdf.setFontSize(11)
        pdf.text('AI 分析報告', margin, 10)

        pdf.setTextColor(50, 50, 50)
        pdf.setFontSize(10)
        let y = 25

        pdf.setFont('helvetica', 'bold')
        pdf.text('市場概況', margin, y); y += 7
        pdf.setFont('helvetica', 'normal')
        const overview = pdf.splitTextToSize(analysis.marketOverview, pageW - margin * 2)
        pdf.text(overview, margin, y); y += overview.length * 5 + 5

        pdf.setFont('helvetica', 'bold')
        pdf.text('市場缺口', margin, y); y += 7
        pdf.setFont('helvetica', 'normal')
        const gaps = pdf.splitTextToSize(analysis.marketGaps, pageW - margin * 2)
        pdf.text(gaps, margin, y); y += gaps.length * 5 + 5

        pdf.setFont('helvetica', 'bold')
        pdf.text('選品建議', margin, y); y += 7
        pdf.setFont('helvetica', 'normal')
        analysis.recommendations.forEach((rec, i) => {
          const lines = pdf.splitTextToSize(`${i + 1}. ${rec}`, pageW - margin * 2)
          pdf.text(lines, margin, y)
          y += lines.length * 5 + 3
        })
      }

      // Page 4: Data table
      pdf.addPage()
      pdf.setFillColor(37, 99, 235)
      pdf.rect(0, 0, pageW, 15, 'F')
      pdf.setTextColor(255, 255, 255)
      pdf.setFontSize(11)
      pdf.text('原始數據', margin, 10)

      pdf.setTextColor(50, 50, 50)
      pdf.setFontSize(9)
      const colKeys = Object.keys(products[0]).filter(k => k !== 'id')
      let y = 25
      pdf.setFont('helvetica', 'bold')
      pdf.text(colKeys.join('  |  '), margin, y); y += 6
      pdf.setFont('helvetica', 'normal')
      products.forEach(p => {
        const row = colKeys.map(k => String(p[k] ?? '')).join('  |  ')
        pdf.text(row, margin, y)
        y += 5
        if (y > pageH - 10) { pdf.addPage(); y = 20 }
      })

      pdf.save(`選品分析_${categoryName}_${new Date().toLocaleDateString('zh-TW').replace(/\//g, '-')}.pdf`)
    } catch (err) {
      console.error('PDF export error:', err)
      alert('PDF 匯出失敗，請重試')
    } finally {
      setExporting(false)
    }
  }

  return (
    <button
      onClick={handleExport}
      disabled={exporting}
      className="px-4 py-2 text-sm font-medium bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
    >
      {exporting ? '產生中...' : '匯出 PDF'}
    </button>
  )
}
