# 碎片化知识中转库

> 一个纯前端、无后端的 Markdown 知识归档与碎片化管理工具  
> **快速粘贴 · 灵活分类 · 离线存储**

[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)

---


## 📌 项目背景

在 AI 时代，我们每天通过对话、网页、文档接收大量碎片化信息。许多有价值的内容往往一闪而过，散落在聊天窗口或临时笔记中。  
**SeaChange** 因此诞生——它是一个 **纯前端、轻量级** 的知识面板，让你能够：

- **随时粘贴** 剪贴 Markdown 、HTML 、常规富文本等内容
- **灵活归档** 用自定义分类和 Emoji 管理知识体系
- **本地存储** 所有数据保存在浏览器中，无需服务器，刷新不丢失，记得定时导出存档

---

## ✨ 核心功能

| 功能 | 说明 |
|------|------|
| 📋 **快速粘贴** | 在页面任意位置按 `Ctrl+V`，或点击右下角 `＋` 按钮，自动将剪贴板内容保存为新文档（自动提取标题）。 |
| 📁 **分类管理** | 创建分类文件夹，自定义 Emoji 图标，支持拖拽排序、重命名、删除。文档可直接拖入分类快速归类。 |
| ⭐ **置顶 & 评分** | 重要文档可置顶（📌），并用 1~5 星标记优先级，方便筛选。 |
| 🖼️ **HTML 预览** | 不仅支持标准 Markdown，还能渲染 HTML 内容（iframe 预览），适合保存网页片段或富文本。 |
| 📝 **富文本复制** | 一键复制渲染后的富文本（带样式），可直接粘贴到 Word、邮件等应用中。 |
| 💾 **离线存储** | 所有文档、分类、主题偏好均保存在浏览器 `localStorage`，关闭页面数据不丢失。 |
| 📤 **导入导出** | 支持导出全部数据为 JSON 备份，也支持导入单个 `.md` / `.txt` / `.html` 文件或完整备份。 |
| 🌙 **暗黑模式** | 一键切换亮色 / 暗黑主题，护眼且美观。 |
| 🔄 **撤销 & 重做** | 支持 `Ctrl+Z` / `Ctrl+Y` 撤销/重做文档操作，避免误删。 |
| 🎨 **自由布局** | 可拖拽调整侧边栏宽度，卡片支持拖拽移动顺序，分类可拖拽排序。 |

---

## 🖥️ 技术栈

- **原生 HTML5 / CSS3 / JavaScript**（ES6+）
- **[marked.js](https://marked.js.org/)** – 解析 Markdown 为 HTML
- **localStorage** – 数据持久化存储
- **响应式设计** – 适配 PC、平板、手机

> 无任何后端依赖，一个 `.html` 文件即可运行。


---

## 📁 数据格式

所有数据以 JSON 格式保存在 localStorage 中，备份文件结构如下：

```json
{
  "categories": [
    { "id": "cat_1", "name": "工作笔记", "emoji": "💼", "createdAt": 1620000000000 }
  ],
  "documents": [
    {
      "id": "doc_abc123",
      "title": "关于SeaChange",
      "content": "# Markdown 内容...",
      "categoryId": "cat_1",
      "pinned": true,
      "rating": 5,
      "createdAt": 1620000000000,
      "updatedAt": 1620000000000
    }
  ]
}
```



---

## 📄 许可证

本项目采用 **MIT 许可证**，详情见 [LICENSE](LICENSE) 文件。  
你可以自由使用、修改、分发，但请保留原始版权声明。

---

## 👨‍💻 作者

**SeaChange** – 个人开发者，热爱构建小而美的工具。  
- 个人博客：[http://www.seachange.chat](http://www.seachange.chat)  

---



**如果这个工具对你有帮助，请给一个 ⭐ 支持一下！**
