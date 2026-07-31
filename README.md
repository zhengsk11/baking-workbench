# 烘焙工作台 Baking Workbench

> 配方管理、成本计算、份量换算、采购清单、烘焙计时器，一站式烘焙工作台。

## 功能

- 配方 CRUD（新增、编辑、删除、分类、搜索）
- 配料与成本计算（单品价自动算）
- 份量缩放（×½ / ×1 / ×2 / ×3 / ×5 / 自定义）
- 采购清单（多配方合并原料，一键复制）
- 烘焙计时器（圆形倒计时、到点提醒）
- 数据持久化（localStorage）
- 明暗主题切换、响应式布局

## 技术栈

Vite 6 + React 19 + TypeScript + Tailwind CSS 4 + Framer Motion + Lucide

## 本地运行

```bash
pnpm install
pnpm dev          # 开发
pnpm build        # 构建到 dist/
pnpm preview      # 预览构建产物
```

## 部署到 Vercel

```bash
./deploy-vercel.sh
```

或手动：

```bash
npx vercel        # 首次登录/关联项目
npx vercel --prod # 生产部署
```

`vercel.json` 已配置好框架（Vite）、构建命令和 SPA 路由重写，无需额外设置。
