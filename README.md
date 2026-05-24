# ⛅ 期货气象图 · 大宗商品产区气象监测平台

![Leaflet](https://img.shields.io/badge/Leaflet-1.9.4-green)
![Chart.js](https://img.shields.io/badge/Chart.js-4.4.0-orange)
![License](https://img.shields.io/badge/license-MIT-blue)

**期货气象图** 是一个纯前端气象监测仪表盘，实时追踪中国主要大宗商品产区的天气状况，帮助交易者、投资者和产业链从业者快速评估天气对商品供给的潜在影响。

## 🚀 快速开始

无需安装任何依赖，直接在浏览器打开：

```bash
# 方式一：直接双击 index.html
open index.html

# 方式二：用静态服务器（推荐）
npx serve .
# 或
python -m http.server 8080
```

然后浏览器访问 `http://localhost:8080` 即可。

## ✨ 功能特性

### 🌏 交互地图
- Leaflet 深色地图 + 温度色标标记
- 选中产区自动缩放定位
- 悬停弹出实时气象简报
- 中国范围参考框

### 📊 气象数据
- **数据源：** Open-Meteo（免费，无需 API Key）
- **频次：** 每 30 分钟自动刷新
- **指标：** 温度、降水、风速、天气编码
- **7 天趋势：** 最高/最低温度折线图 + 降水柱状图

### ⚠️ 智能预警
- **红色预警：** 极端高温（≥38°C）/ 低温（≤-15°C）/ 暴雨（≥100mm）/ 大风（≥50km/h）
- **黄色预警：** 高温（≥35°C）/ 低温（≤-5°C）/ 大雨（≥50mm）/ 大风（≥30km/h）
- 左侧商品列表红/黄/绿圆点一目了然
- 底部预警条汇总危险产区

### 🔄 产区对比
- 最多同时对比 4 个产区的温度
- 支持跨商品对比（如大豆 vs 玉米）
- 任意移除或一键清空

### ⌨️ 快捷键
- `Ctrl+F` — 聚焦搜索框
- `Esc` — 清空搜索 + 取消选择

## 📂 商品覆盖

| 类别 | 商品 | 产区数 |
|------|------|--------|
| 🌱 农产品 | 大豆、玉米、小麦、水稻、棉花、甘蔗、天然橡胶 | 25 |
| 🛢️ 能源 | 煤炭、石油、天然气 | 9 |
| 🔩 金属 | 铁矿石、铜、铝 | 9 |

## 🏗️ 技术栈

| 技术 | 用途 |
|------|------|
| [Leaflet](https://leafletjs.com/) | 交互式地图渲染 |
| [Chart.js](https://www.chartjs.org/) | 温度/降水趋势图表 |
| [Open-Meteo](https://open-meteo.com/) | 免费天气 API |
| [Font Awesome](https://fontawesome.com/) | 图标库 |
| 原生 JavaScript | 零依赖，纯前端的业务逻辑 |

## 📁 项目结构

```
Commodity-Weather-Chart-main/
├── index.html      # 主页面（三栏布局）
├── app.js          # 核心逻辑（地图、API、图表、对比）
├── data.js         # 静态数据（商品产区、预警阈值）
├── style.css       # 暗色主题 + 响应式样式
├── CLAUDE.md       # Claude 开发指引（英文）
└── README.md       # 本文件
```

## 🔧 开发指南

### 添加新商品/产区

编辑 `data.js`，在 `COMMODITY_DATA` 对应分类下添加条目即可，无需修改其他文件。

```javascript
// 示例：添加新商品
{
    id: 'apple',
    name: '苹果',
    icon: '🍎',
    category: 'agriculture',
    regions: [
        { name: '陕西洛川', lat: 35.76, lng: 109.43, production: '苹果之乡', area: '洛川县' },
    ]
}
```

### 本地开发

本项目的 `dev` 分支用于日常开发，使用 Conventional Commits：

```bash
git checkout dev
git checkout -b feat/xxx
# 开发...
git add .
git commit -m "feat(xxx): 改动描述"
```

## 📜 许可证

MIT License © 2024

---

> 🌤️ 数据说明：气象数据来自 Open-Meteo 免费 API，每日更新频率受限于 API 限制。极端天气预警仅供参考，不构成投资建议。
