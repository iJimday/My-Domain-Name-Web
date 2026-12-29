# 小趴菜 | 小戴米铺

精选优质域名的静态展示与售卖站点，纯前端实现，零依赖、零构建，可直接托管在 GitHub Pages 或任意静态服务器上。

- 线上地址：<https://www.pacai.cn>
- 站点名称：小趴菜 | 小戴米铺
- 站长：阿戴先生（[jimday.cn](https://jimday.cn/)）
- 联系邮箱：iJimday@gmail.com

> 本项目是 [woohui/Yumi](https://github.com/woohui/Yumi) 的 fork 版本，在其基础上做了大量二次开发（数据驱动渲染、高级搜索、分页、中英切换、SEO 结构化数据等）。原项目版权归原作者所有，本项目遵循 MIT License，详见 [LICENSE](LICENSE) 与文末「致谢」。

## 功能特性

**域名展示**

- 卡片式列表，展示域名、含义说明、标签、注册商、字符长度、到期时间与售价
- 精选 / 可议价 / 特惠等状态徽标
- 已售出域名独立板块展示
- 数据集中维护在 `assets/js/domains.js`，新增域名只需追加一条记录，无需手写 HTML

**筛选与检索**

- 后缀快捷筛选：`com`、`cn`、`net` 固定在前，其余后缀按数据动态生成并显示数量
- 关键词搜索：支持域名、标签、含义的模糊匹配
- 高级搜索：价格区间、长度区间、注册商、域名类型（纯字母 / 纯数字 / 杂米）、域名状态、到期时间
- 排序：默认、价格高低、长度长短、到期远近，共 7 种
- 分页：每页 12 条，支持 `?search=` 等 URL 参数直达

**交互与体验**

- 点击域名或邮箱图标一键复制，带 Toast 提示（含降级方案，兼容非 HTTPS 环境）
- 中 / 英双语切换，`translate.js` 按需注入：中文用户不下载 153KB 翻译脚本，切换英文时才加载
- 语言偏好持久化到 `localStorage`，并支持 `?lang=english` 分享链接
- PC / 平板 / 手机分别渲染（部分内容在移动端折叠为 `<details>`）
- 响应式布局，适配桌面与移动设备

**SEO 与统计**

- 完整的 Meta、Open Graph、Twitter Card、Canonical、hreflang
- Schema.org 结构化数据（Organization + WebSite + SearchAction）
- `robots.txt`、`sitemap.xml`、`sitemap_baidu.xml`、百度站点验证文件
- 51.la 与百度统计

## 技术栈

| 层次 | 说明 |
| --- | --- |
| 页面 | 原生 HTML5，单页 `index.html` |
| 样式 | 原生 CSS3（Grid / Flexbox），CSS 变量控制主题 |
| 脚本 | 原生 JavaScript（ES6），无框架、无打包工具 |
| 图标 | Font Awesome 6（本地字体文件，不依赖 CDN） |
| 数据 | `assets/js/domains.js` 中的 JS 对象数组 |
| 翻译 | translate.js（按需加载） |

## 目录结构

```text
My-Domain-Name-Web/
├── index.html                 # 页面结构、SEO 元信息、结构化数据
├── CNAME                      # GitHub Pages 自定义域名：www.pacai.cn
├── LICENSE                    # MIT 许可协议（含上游版权声明）
├── README.md                  # 本文件
├── robots.txt                 # 爬虫规则
├── sitemap.xml                # 站点地图
├── sitemap_baidu.xml          # 百度站点地图
├── urls.txt                   # 百度主动推送用的 URL 列表
├── baidu_verify_codeva-*.html # 百度站点验证文件
├── assets/
│   ├── css/
│   │   ├── style.css          # 主体样式
│   │   └── all.min.css        # Font Awesome
│   ├── js/
│   │   ├── domains.js         # 在售 / 已售域名数据
│   │   ├── script.js          # 渲染、筛选、排序、分页、复制、语言切换
│   │   ├── translate.js       # 翻译核心（按需加载）
│   │   ├── translate.min.js   # 翻译核心压缩版
│   │   ├── translate-config.js# 翻译配置
│   │   └── tongji.js          # 51.la + 百度统计
│   └── webfonts/              # Font Awesome 字体文件
└── img/                       # favicon 多尺寸、OG 分享图
```

## 快速开始

### 本地预览

因为是纯静态站点，用任意 HTTP 服务器打开根目录即可（直接双击 `index.html` 也能看，但 `fetch`、剪贴板等 API 在 `file://` 下可能受限）：

```bash
# Python 3
python -m http.server 8080

# 或 Node.js
npx serve .
```

然后访问 <http://localhost:8080>。

### 部署到 GitHub Pages

1. Fork 或克隆本仓库；
2. 仓库 **Settings → Pages**，Source 选择 `main` 分支根目录；
3. `CNAME` 已写入 `www.pacai.cn`，如换成自己的域名，请同步修改该文件并在 DNS 添加 CNAME 记录；
4. 开启 HTTPS 后访问自定义域名即可。

### 部署到其他主机

把 `index.html`、`assets/`、`img/`、`robots.txt`、`sitemap.xml` 等文件原样上传到站点根目录，无需任何构建步骤。

## 自定义指南

### 新增或修改域名

编辑 `assets/js/domains.js` 中的 `domainData` 数组，追加一条对象：

```javascript
{
  id: 49,                                        // 唯一编号
  domain: 'example.com',                         // 域名
  link: 'https://mi.aliyun.com/domain-detail?domain=example.com', // 购买链接
  tags: [{ text: '7字母', class: 'tag-com' }],    // 标签（可多个）
  price: '1022', priceValue: 1022,               // 展示价格 / 数值价格（用于排序筛选）
  note: '域名含义与适用行业说明',
  registrar: '阿里云',                            // 阿里云 / 易名 / 爱名网
  length: 7,                                     // 字符长度（不含后缀）
  suffix: 'com',                                 // 后缀，用于筛选按钮
  expiry: '2027-01-01',                          // 到期时间
  badge: { text: '精选', class: 'badge badge-featured' }, // 可为 null
  type: 'letter',                                // letter 纯字母 / number 纯数字 / mixed 杂米
  status: 'featured'                             // negotiable 可议价 / featured 精选 / discount 特惠
}
```

已售域名写到同一文件的 `soldDomains` 数组，字段为 `id`、`domain`、`suffix`，`showOnPC: true` 表示桌面端也展示。

### 调整主题与图片

- 主题色、间距、圆角：`assets/css/style.css` 顶部 CSS 变量与 `.header` 渐变；
- 站点图标：替换 `img/favicon.svg`、`img/favicon-32x32.png`、`img/favicon-128x128.png`、`img/favicon-256x256.png`；
- 社交分享图：替换 `img/og-preview.jpg`（建议 1200×630）。

### 换成自己的站点信息

全局搜索替换以下内容：

- `https://www.pacai.cn`：canonical、`og:url`、结构化数据、`sitemap.xml`、`robots.txt`、`urls.txt`
- `iJimday@gmail.com`：`index.html` 页头页脚、FAQ、结构化数据
- `CNAME` 中的域名
- `assets/js/tongji.js` 中的统计代码 ID（或整段删除）

## 许可协议

本项目采用 **MIT License** 授权，可自由使用、修改、分发与商用，保留版权与许可声明即可。

由于本项目 fork 自 [woohui/Yumi](https://github.com/woohui/Yumi)，按照 MIT 协议要求，[LICENSE](LICENSE) 中同时保留了上游项目的版权声明（Copyright © 2025 w）与本项目二次开发的版权声明（Copyright © 2026 阿戴先生 / Jimday）。分发本项目时请一并保留该文件。

## 致谢

- [woohui/Yumi](https://github.com/woohui/Yumi)：本项目的原型与基础 UI，感谢原作者开源。若你也想搭一个自己的米表，欢迎先去给原仓库点个 Star。
- [Font Awesome](https://fontawesome.com/)：图标字体（遵循其 CC BY 4.0 / SIL OFL / MIT 授权）。
- [translate.js](https://github.com/xnx3/translate)：中英切换能力。

## 联系方式

- 邮箱：iJimday@gmail.com
- 我的其他米铺：[阿里云](https://mi.aliyun.com/shop/16484) · [易名](https://620934.shop.ename.com/) · [爱名网](https://am.22.cn/1010036) · [Furls.cn](https://furls.cn)
- 站长主页：[Jimday.cn](https://jimday.cn/)

---

<sub>Copyright © 2026 Jimday.cn All Rights Reserved. 基于 [Yumi](https://github.com/woohui/Yumi) 二次开发，MIT License。</sub>
