# 数据样本库 · Crawler Samples

基于 **React + TypeScript + Vite + Tailwind CSS** 构建的多端爬虫样本展示站。支持按端形态（`Web` / `小程序` / `Android` / `iOS`）和行业分类检索目录、在线浏览交互式数据表（排序 / 过滤 / 分页 / 侧滑详情抽屉）、格式化 JSON 预览、字段定义以及导出 JSON / CSV。

## 当前收录站点（15 个站点 · 30 张子表 · 788 条样本）

| 端 | 站点 | 分类 | 子表 | 在线样本 |
|---|---|---|---:|---:|
| Web | 抖音短视频 (`douyin`) | 短视频社交 | 2 | 60 |
| Web | 小红书社区 (`xiaohongshu`) | 图文社区 | 3 | 80 |
| Web | 飞常准 FlightADSB (`flightadsb`) | 航空动态 | 3 | 22 |
| Web | 达美航空 Delta (`delta`) | 航空动态 | 2 | 79 |
| Web | 爱彼迎 Airbnb (`airbnb`) | 酒旅民宿 | 2 | 46 |
| Web | 网上房地产 (`fangdi`) | 房产交易 | 2 | 40 |
| Web | 京东秒杀 (`jd`) | 电商零售 | 1 | 40 |
| Web | 欧冶云商 (`ouyeel`) | 大宗工业 | 1 | 40 |
| Web | 赢商网 (`yingshangwang`) | 商业地产 | 1 | 40 |
| Web | 欧贝采购 (`obei`) | 政企招采 | 1 | 40 |
| Web | 票星球 (`piaoxingqiu`) | 票务演出 | 1 | 46 |
| Web | 维普期刊 (`qikan`) | 学术文献 | 1 | 60 |
| 小程序 | 美团小程序 (`meituan-miniapp`) | 本地生活 | 5 | 109 |
| Android | BOSS直聘 (`bosszhipin`) | 招聘求职 | 1 | 38 |
| iOS | 小黑盒 (`heybox`) | 游戏社区 | 4 | 48 |

## 本地开发与校验

```bash
# 本地预览
npm run dev

# 数据结构与敏感字段校验
python scripts/validate_datasets.py

# 类型检查与生产构建
npm run build
```

## 新增站点方法

1. 将预处理后的站点 JSON 放到 `src/data/datasets/<slug>.json`（需包含 `platform`: `web` | `miniapp` | `android` | `ios`）。
2. 在 `src/data/registry.ts` 中导入并追加至 `SITES`。
3. 运行 `python scripts/validate_datasets.py` 与 `npm run build` 验证。

## 部署到 GitHub Pages（使用 `github-sample` SSH）

```bash
git add .
git commit -m "feat: add multi-platform crawler sample catalog"
git remote add origin git@github-sample:lixiang-u0020/<仓库名>.git
git push -u origin main
```

在仓库 **Settings → Pages → Source** 选择 **GitHub Actions**，内置 `.github/workflows/deploy-pages.yml` 会自动构建部署。
