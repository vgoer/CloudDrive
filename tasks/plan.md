# 企业级在线网盘 — 实施计划

> **基于**: SPEC.md v1.1  
> **日期**: 2026-06-11  
> **仓库**: web-frontend (Next.js) + server-backend (NestJS)

---

## 架构决策

| 决策 | 选择 | 理由 |
|------|------|------|
| 仓库策略 | 前后端分离 (2 repos) | 用户明确要求 |
| UI 库 | Shadcn UI (基于 Radix) | 比 Ant Design 更轻量，与 Tailwind 深度集成，组件可直接修改源码 |
| 状态管理 | Zustand (UI) + TanStack Query (Server) | Zustand 轻量无 boilerplate；TanStack Query 自动缓存/失效/重取 |
| 动画框架 | Framer Motion 11.x | 用户明确要求；声明式 API + 手势 + layout 动画 |
| 文件存储 | rustfs (StorageAdapter 接口隔离) | 用户指定；接口层保证可替换性 |
| 任务队列 | BullMQ (基于 Redis) | 与 Redis 复用基础设施；用于预览生成、自动清理 |
| 测试 | Vitest (前端) + Jest (后端) + Playwright (E2E) | 各自生态最佳实践 |

---

## 依赖拓扑 (简化)

```
Phase 1 ───────────────────────────────────────
  T1.1(后端脚手架) → T1.2(DB) → T1.3(Auth API)
  T1.4(前端脚手架) → T1.5(动画) → T1.6(Auth UI)
                     ║ Checkpoint P1 ║

Phase 2 ───────────────────────────────────────
  T2.1(Storage+Files) → T2.2(Folders)
       ↓                    ↓
  T2.3(FileTable) ← T2.4(Upload) ← T2.5(FolderTree) → T2.6(Search)
                     ║ Checkpoint P2 ║

Phase 3 ───────────────────────────────────────
  T3.1(Preview API)   T3.2(Shares API)
       ↓                    ↓
  T3.3(Preview UI)    T3.4(Share UI)
                     ║ Checkpoint P3 ║

Phase 4 ───────────────────────────────────────
  T4.1(Trash API)    T4.2(Batch+Admin API)
       ↓                    ↓
  T4.3(Trash UI)     T4.4(Batch UI) + T4.5(Admin UI)
              ↓
       T4.6(性能优化) → T4.7(E2E)
                     ║ Checkpoint P4 ✅ ║
```

---

## 垂直切片说明

每个 Phase 按「后端 API → 前端 UI → 联调验证」顺序执行。不按水平层拆分（如"所有后端 API" → "所有前端页面"），保证每个 Phase 结束时用户能感知到完整的功能增量。

---

## 关键文件清单

### 后端核心文件
- `src/main.ts` — 应用入口，全局管道/守卫/过滤器注册
- `src/modules/auth/` — 认证模块 (controller + service + strategies + guards)
- `src/modules/files/` — 文件模块 (upload init/chunk/complete, download, CRUD)
- `src/modules/folders/` — 文件夹模块
- `src/modules/shares/` — 分享模块
- `src/modules/trash/` — 回收站模块
- `src/modules/preview/` — 预览模块
- `src/infrastructure/storage/` — rustfs 适配器
- `src/infrastructure/database/` — Prisma 服务
- `src/common/` — 过滤器/拦截器/管道/装饰器

### 前端核心文件
- `src/app/(dashboard)/layout.tsx` — 控制台布局壳 + 路由守卫
- `src/app/(dashboard)/files/page.tsx` — 文件管理主页
- `src/components/file/file-table.tsx` — 文件列表表格
- `src/components/upload/upload-dropzone.tsx` — 拖拽上传区
- `src/components/preview/preview-dialog.tsx` — 预览分发入口
- `src/app/share/[code]/page.tsx` — 公开分享页
- `src/lib/constants/motion-tokens.ts` — 动画令牌
- `src/lib/api/` — API 请求封装
- `src/stores/` — Zustand stores (auth, upload)
- `src/hooks/` — 自定义 hooks (use-files, use-reduced-motion)
