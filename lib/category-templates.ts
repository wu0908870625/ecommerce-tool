import { CategoryTemplate } from './types'

export const CATEGORY_TEMPLATES: CategoryTemplate[] = [
  {
    category: '3C 電子',
    templates: [
      { xAxis: '價格', yAxis: '效能', label: '效能 vs 價格' },
      { xAxis: '功能多樣性', yAxis: '攜帶性', label: '攜帶性 vs 功能多樣性' },
    ],
  },
  {
    category: '美妝保養',
    templates: [
      { xAxis: '價格', yAxis: '功效性', label: '功效性 vs 價格' },
      { xAxis: '品牌知名度', yAxis: '成分天然度', label: '成分天然度 vs 品牌知名度' },
    ],
  },
  {
    category: '服飾時尚',
    templates: [
      { xAxis: '價格', yAxis: '設計感', label: '設計感 vs 價格' },
      { xAxis: '品牌質感', yAxis: '年齡層廣度', label: '年齡層廣度 vs 品牌質感' },
    ],
  },
  {
    category: '食品飲料',
    templates: [
      { xAxis: '便利性', yAxis: '健康度', label: '健康度 vs 便利性' },
      { xAxis: '價格', yAxis: '口味獨特性', label: '口味獨特性 vs 價格' },
    ],
  },
  {
    category: '家居用品',
    templates: [
      { xAxis: '設計感', yAxis: '實用性', label: '實用性 vs 設計感' },
      { xAxis: '價格', yAxis: '耐用性', label: '耐用性 vs 價格' },
    ],
  },
  {
    category: '保健養生',
    templates: [
      { xAxis: '價格', yAxis: '科學實證度', label: '科學實證度 vs 價格' },
      { xAxis: '功效全面性', yAxis: '方便服用', label: '方便服用 vs 功效全面性' },
    ],
  },
  {
    category: '母嬰玩具',
    templates: [
      { xAxis: '娛樂性', yAxis: '教育性', label: '教育性 vs 娛樂性' },
      { xAxis: '價格', yAxis: '安全性', label: '安全性 vs 價格' },
    ],
  },
]
