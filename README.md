# 个人工作档案网站

网站地址：https://meilide38.github.io/dabao/

## 技术结构

- **Zola 0.23.6**：Rust 编写的静态网站生成器。
- **Tera**：Zola 内置模板引擎，负责页面布局。
- **Markdown**：维护页面文字内容。
- **CSS**：响应式布局、排版和视觉样式。
- **GitHub Actions + GitHub Pages**：自动检查、构建并发布静态文件。

页面不依赖浏览器端 WebAssembly，也不需要运行时服务器或数据库。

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
