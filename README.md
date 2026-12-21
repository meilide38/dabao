# 个人工作档案网站

网站地址：https://meilide38.github.io/dabao/

## 个人简历页面

独立简历页：https://meilide38.github.io/dabao/resume/

- 页面内容源：`content/resume.md`
- 页面模板：`templates/resume.html`
- 页面样式：`static/css/resume.css`
- 打印交互：`static/js/resume.js`

简历页沿用网站的森林绿、纸白与莱姆绿配色，支持手机浏览，并提供「打印 / 保存 PDF」按钮和 A4 打印样式。首页顶部胶囊、目录浮层和结尾屏均有入口。

## 倒数日页面

独立倒数日页：https://meilide38.github.io/dabao/countdown/

- 页面内容源：`content/countdown.md`
- 页面模板：`templates/countdown.html`
- 页面样式：`static/css/countdown.css`
- 页面交互：`static/js/countdown.js`
- 事件数据：`static/countdown.json`（由 CountAway Markdown 备份整理而来）

页面按年份归档，显示每条记录「已经 / 还有多少天」，支持按状态、阶段筛选和关键词搜索。数据在构建时读取，无需额外接口。

## 项目档案页面

独立项目页：https://meilide38.github.io/dabao/project/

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
- **GitHub Actions + GitHub Pages**：手动检查、构建并发布静态文件。

页面不依赖浏览器端 WebAssembly，也不需要运行时服务器或数据库。

## 版本控制与网站部署

- **源码版本以 Git 提交为准**：每次修改都保留独立 commit，可通过完整 commit SHA 精确定位或回退。
- **正式部署只从 main 分支手动触发**：push、Pull Request 和功能分支不会自动覆盖线上网站。
- **部署版本号格式**：`YYYYMMDDHHmm-r运行编号.尝试编号`，时间采用 Asia/Shanghai（北京时间）。例如：`202612221430-r18.1`。
- **部署版本不等于源码版本**：同一份 Git 提交可以重复部署，每次部署都有独立编号；真正的源码身份仍由 commit SHA 确定。
- **线上版本记录**：每次构建都会生成 `/version.json`，记录部署编号、北京时间、分支、完整 commit SHA 和 Zola 版本。
- **回滚方式**：先将代码回退到目标 commit，再从 main 手动运行部署工作流；不通过覆盖历史提交来回滚。
- **不自动创建 Git Tag 或 GitHub Release**：静态网站部署记录保存在 Actions 运行记录和 `/version.json`，避免把每次网站部署误当成软件发行版。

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
