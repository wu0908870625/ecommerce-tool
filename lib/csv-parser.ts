import { Product } from './types'
import { generateProductId } from './quadrant-logic'

export interface ParseResult {
  products: Product[]
  columns: string[]
  error?: string
}

function detectEncoding(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer)

  // Check BOM
  if (bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf) return 'utf-8'

  // Heuristic: count bytes that suggest Big5 vs UTF-8
  let big5Score = 0
  let utf8Score = 0

  for (let i = 0; i < Math.min(bytes.length, 2000); i++) {
    const b = bytes[i]
    if (b >= 0xa1 && b <= 0xfe) {
      const next = bytes[i + 1]
      if (next >= 0x40 && next <= 0xfe && next !== 0x7f) {
        big5Score++
        i++
      }
    } else if (b >= 0xc0 && b <= 0xdf) {
      const next = bytes[i + 1]
      if (next >= 0x80 && next <= 0xbf) {
        utf8Score++
        i++
      }
    } else if (b >= 0xe0 && b <= 0xef) {
      const n1 = bytes[i + 1]
      const n2 = bytes[i + 2]
      if (n1 >= 0x80 && n1 <= 0xbf && n2 >= 0x80 && n2 <= 0xbf) {
        utf8Score += 2
        i += 2
      }
    }
  }

  return big5Score > utf8Score ? 'big5' : 'utf-8'
}

function decodeBuffer(buffer: ArrayBuffer): string {
  const encoding = detectEncoding(buffer)
  try {
    const decoder = new TextDecoder(encoding)
    return decoder.decode(buffer)
  } catch {
    return new TextDecoder('utf-8').decode(buffer)
  }
}

function parseCSVText(text: string): ParseResult {
  const lines = text.trim().split(/\r?\n/)
  if (lines.length < 2) {
    return { products: [], columns: [], error: 'CSV 格式錯誤：需要至少一行標題和一行資料' }
  }

  const headers = lines[0].split(',').map(h => h.trim().replace(/^"|"$/g, ''))
  if (headers.length < 2) {
    return { products: [], columns: [], error: 'CSV 格式錯誤：需要至少兩個欄位' }
  }

  const products: Product[] = []

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim()
    if (!line) continue

    const values = line.split(',').map(v => v.trim().replace(/^"|"$/g, ''))
    const product: Product = { id: generateProductId(), name: '' }

    headers.forEach((header, idx) => {
      const value = values[idx] ?? ''
      if (header === 'name' || header === '商品名稱' || header === '名稱' || idx === 0) {
        product.name = value
      } else {
        const num = parseFloat(value)
        product[header] = isNaN(num) ? value : num
      }
    })

    if (!product.name) product.name = `商品 ${i}`
    products.push(product)
  }

  if (products.length < 4) {
    return { products: [], columns: [], error: '至少需要 4 個商品才能產生象限分析' }
  }
  if (products.length > 50) {
    return { products: [], columns: [], error: '最多支援 50 個商品' }
  }

  const numericColumns = headers.filter((h, idx) => {
    if (idx === 0) return false
    return products.some(p => typeof p[h] === 'number')
  })

  if (numericColumns.length < 2) {
    return { products: [], columns: [], error: 'CSV 需要至少兩個數值欄位作為分析維度' }
  }

  return { products, columns: numericColumns }
}

export async function parseCSVFile(file: File): Promise<ParseResult> {
  return new Promise((resolve) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      const buffer = e.target?.result as ArrayBuffer
      const text = decodeBuffer(buffer)
      resolve(parseCSVText(text))
    }
    reader.onerror = () => {
      resolve({ products: [], columns: [], error: '檔案讀取失敗' })
    }
    reader.readAsArrayBuffer(file)
  })
}
