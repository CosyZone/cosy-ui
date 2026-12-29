# Cosy UI

[![English](https://img.shields.io/badge/English-violet)](README.md)
[![简体中文](https://img.shields.io/badge/中文文档-gray)](docs/README-zh.md)
[![Release](https://img.shields.io/github/v/release/cosyzone/cosy-ui?style=flat-square&logo=github&color=blue)](https://github.com/yuaotian/go-cursor-help/releases/latest)
[![DEV](https://img.shields.io/badge/DEV-gray)](README-dev.md)
[![NPM](https://img.shields.io/badge/NPM-orange)](https://www.npmjs.com/package/@coffic/cosy-ui)
![NPM Downloads](https://img.shields.io/npm/dm/%40coffic%2Fcosy-ui)
![NPM Version](https://img.shields.io/npm/v/%40coffic%2Fcosy-ui)
[![Coffic](https://img.shields.io/badge/Coffic-green)](https://coffic.cn)
[![Maintainer](https://img.shields.io/badge/Maintainer-blue)](https://github.com/nookery)
![GitHub License](https://img.shields.io/github/license/cosyzone/cosy-ui)

This is an Astro component library that provides a unified UI style for multiple projects under the same organization.

## Quick Start

Installation

```bash
npm install @coffic/cosy-ui
```

Usage in Astro components:

```astro
---
import "@coffic/cosy-ui/app.css";
import { Button } from "@coffic/cosy-ui";
---
<Button>Hi</Button>
```

### Styles

Cosy UI ships its own hand-written CSS — the host project needs no Tailwind or daisyUI.

- `@coffic/cosy-ui/app.css` — the full stylesheet (design tokens, base reset, utilities). Import it once, e.g. in your root layout.
- `@coffic/cosy-ui/embed.css` — scoped variant for sites that already have their own reset and theme variables: styles stay inside `.cosy-scope`, so the host page is untouched. Wrap the UI in `<div class="cosy-scope">…</div>`.

Requires Astro 7 (`astro ^7.0.0`).
