# Cosy UI

[![English](https://img.shields.io/badge/English-violet)](../README.md)
[![简体中文](https://img.shields.io/badge/中文文档-gray)](README-zh.md)
[![开发文档](https://img.shields.io/badge/开发文档-gray)](README-dev.md)
[![NPM](https://img.shields.io/badge/NPM-orange)](https://www.npmjs.com/package/@coffic/cosy-ui)
![NPM Version](https://img.shields.io/npm/v/%40coffic%2Fcosy-ui)
![NPM Downloads](https://img.shields.io/npm/dm/%40coffic%2Fcosy-ui)
[![Coffic](https://img.shields.io/badge/Coffic-green)](https://coffic.cn)
[![Maintainer](https://img.shields.io/badge/Maintainer-blue)](https://github.com/nookery)
![GitHub License](https://img.shields.io/github/license/cosyzone/cosy-ui)

这是一个 Astro 组件库，为同一个组织下的多个项目提供统一的 UI 风格。

## 快速开始

### 安装

```bash
npm install @coffic/cosy-ui
```

### 在 Astro 组件中使用

```astro
---
import '@coffic/cosy-ui/app.css';
import { Button } from '@coffic/cosy-ui';
---

<Button>Hi</Button>
```

### 样式入口

Cosy UI 自带手写 CSS，宿主项目不需要 Tailwind 或 daisyUI。

- `@coffic/cosy-ui/app.css` —— 完整样式（设计令牌、基础重置、工具类），在根布局里引入一次即可。
- `@coffic/cosy-ui/embed.css` —— 嵌入版：重置与主题变量都限制在 `.cosy-scope` 内，不会影响宿主页面；适合已有自己主题变量的站点，把组件包在 `<div class="cosy-scope">…</div>` 里即可。

需要 Astro 7（`astro ^7.0.0`）。
