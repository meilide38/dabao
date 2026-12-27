# 个人工作档案网站

## 在线网站

- **Cloudflare Workers（主站）**：https://dabao-site.3334393082.workers.dev/
- **Cloudflare Pages（备用站）**：https://dabao-ca6.pages.dev/
- **GitHub Pages（备用镜像）**：https://meilide38.github.io/dabao/
- **简历页面（Workers）**：https://dabao-site.3334393082.workers.dev/resume/
- **简历页面（Pages）**：https://dabao-ca6.pages.dev/resume/
- **简历页面（GitHub Pages）**：https://meilide38.github.io/dabao/resume/

## 个人简历页面

独立简历页：https://dabao-site.3334393082.workers.dev/resume/（备用：https://meilide38.github.io/dabao/resume/）

- 页面内容源：`content/resume.md`
- 页面模板：`templates/resume.html`
- 页面样式：`static/css/resume.css`
- 打印交互：`static/js/resume.js`

简历页沿用网站的森林绿、纸白与莱姆绿配色，支持手机浏览，并提供「打印 / 保存 PDF」按钮和 A4 打印样式。首页顶部胶囊、目录浮层和结尾屏均有入口。

## 倒数日页面

独立倒数日页：https://dabao-site.3334393082.workers.dev/countdown/（备用：https://meilide38.github.io/dabao/countdown/）

- 页面内容源：`content/countdown.md`
- 页面模板：`templates/countdown.html`
- 页面样式：`static/css/countdown.css`
- 页面交互：`static/js/countdown.js`
- 事件数据：`static/countdown.json`（由 CountAway Markdown 备份整理而来）

页面按年份归档，显示每条记录「已经 / 还有多少天」，支持按状态、阶段筛选和关键词搜索。数据在构建时读取，无需额外接口。

## 项目档案页面

独立项目页：https://dabao-site.3334393082.workers.dev/project/（备用：https://meilide38.github.io/dabao/project/）

- 页面内容源：`content/project.md`
- 页面模板：`templates/project.html`
- 页面样式：`static/css/project.css`
- 页面交互：`static/js/project.js`
- 项目数据：`static/project.json`（设计文档、源码文件与统计）
- 源码压缩包：`static/project/life-os-engineering-source.zip`

页面展示 LIFE OS 产品 / 架构 / AI 规则文档与工程源码，支持文档切换、源码筛选和路径搜索。个人书稿与签名密钥不包含在公开内容中。首页顶部胶囊、目录浮层和结尾屏均有入口。

## 技术结构

- **Zola 0.23.6**：Rust 编写的静态网站生成器。
- **Tera**：Zola 内置模板引擎，负责页面布局。
- **Markdown**：维护页面文字内容。
- **CSS**：响应式布局、排版和视觉样式。
- **Cloudflare Workers Static Assets**：连接 GitHub `main` 分支，通过 Workers Builds 执行 Zola 检查、构建和部署，作为正式网站。
- **Cloudflare Pages**：旧部署保留作为备用站，不删除。
- **GitHub Actions + GitHub Pages**：监听 `main` 分支的 push 自动检查、构建并发布备用镜像；也支持手动触发。

页面不依赖浏览器端 WebAssembly，也不需要运行时服务器或数据库。

## 版本控制与网站部署

- **源码版本以 Git 提交为准**：每次修改都保留独立 commit，可通过完整 commit SHA 精确定位或回退。
- **自动部署分支**：Cloudflare Workers、Cloudflare Pages 备用站与 GitHub Pages 均跟随 `main` 分支更新。
- **Cloudflare Workers**：由 Cloudflare Workers Builds 独立构建和发布，不依赖 GitHub Actions。
- **Cloudflare Pages**：旧项目继续保留并跟随 `main` 分支部署，作为回滚备用。
- **GitHub Pages**：由 `.github/workflows/pages.yml` 执行 `zola check`、构建和部署；支持 `push` 到 `main` 自动触发，也支持 `workflow_dispatch` 手动触发。
- **回滚方式**：将代码恢复到目标 commit，再推送到 `main`，两个托管平台会按各自部署流程更新。
- **不自动创建 Git Tag 或 GitHub Release**：网站部署不等于软件发行版。

## 本地预览

安装 Zola 后，在仓库根目录运行：

```sh
zola serve
```

## 检查与构建

```sh
zola check --skip-external-links
zola build
```

构建产物位于 `public/`。

## 全屏信息流交互

首页采用 Zola 静态页面和原生 JavaScript，不依赖前端框架。

- 手机上下滑动、桌面滚轮或键盘方向键切换画面。
- 右侧操作栏支持点赞、收藏和分享当前画面。
- 话语样本可通过箭头、圆点、手机横滑或键盘左右键切换。
- 能力卡片打开详情弹层；顶部目录可跳转到十个画面。
- 当前画面、样本位置、点赞、收藏和弹层状态保存在浏览器本地的单个 JSON 记录中。
- 可通过 `#s2`、`#detail-A01` 和 `#menu` 直接定位。

本地预览：

```sh
zola serve
zola check --skip-external-links
zola build
```
