# 企业级在线网盘 — 技术规范书 (SPEC)

> **版本**: v1.0  
> **日期**: 2026-06-11  
> **状态**: 草案

---

## 1. 项目目标 (Objective)

构建一个**企业级在线网盘系统**，为企业用户提供安全、可靠、高性能的文件存储与管理平台。

### 1.1 目标用户

- **企业 IT 管理员**：管理组织架构、用户权限、存储配额、审计日志
- **企业员工**：上传/下载/预览/分享工作文件，使用文件夹组织内容
- **外部协作者**：通过受控的分享链接访问指定文件

### 1.2 核心价值

| 维度 | 目标 |
|------|------|
| 安全性 | 文件加密存储、细粒度权限控制、访问审计 |
| 可靠性 | 分片上传、断点续传、数据冗余 |
| 性能 | 大文件传输优化、CDN 加速预览 |
| 可扩展 | 支持水平扩展、多存储后端切换 |
| 交互体验 | Framer Motion 驱动的流畅动效，统一的动画令牌体系，60fps 合成层动画 |

### 1.3 成功指标

- 支持单文件上传最大 **10GB**
- 并发上传用户数 ≥ **500**
- 文件列表加载时间 < **500ms** (1000 文件场景)
- 系统可用性 ≥ **99.9%**

---

## 2. 技术栈 (Tech Stack)

### 2.1 前端 (web-frontend)

| 技术 | 版本 | 用途 |
|------|------|------|
| Next.js | 14+ (App Router) | 前端框架，SSR/SSG 混合渲染 |
| React | 18+ | UI 组件库基础 |
| TypeScript | 5.x | 类型安全 |
| Ant Design / Shadcn UI | 最新稳定版 | UI 组件库 |
| Zustand | 4.x | 轻量级状态管理 |
| TanStack Query | 5.x | 服务端状态管理与缓存 |
| Axios | 1.x | HTTP 请求客户端 |
| Framer Motion | 11.x | 声明式动画与交互手势框架 |
| Sass / Tailwind CSS | 最新稳定版 | 样式方案 |

### 2.2 后端 (server-backend)

| 技术 | 版本 | 用途 |
|------|------|------|
| NestJS | 10+ | 后端框架 |
| TypeScript | 5.x | 类型安全 |
| Prisma | 5.x | ORM，数据库迁移管理 |
| PostgreSQL | 16+ | 主数据库（用户、文件元数据、权限） |
| Redis | 7.x | 缓存、Session、消息队列 |
| rustfs | — | 文件存储后端（用户指定） |
| BullMQ | 5.x | 异步任务队列（文件处理、预览生成） |
| JWT + Passport | — | 认证鉴权 |
| Swagger | — | API 文档自动生成 |

### 2.3 基础设施

| 组件 | 方案 |
|------|------|
| 容器化 | Docker + Docker Compose |
| CI/CD | GitHub Actions |
| 日志 | Winston + ELK Stack |
| 监控 | Prometheus + Grafana |
| 代码规范 | ESLint + Prettier + Husky |

---

## 3. MVP 功能范围 (Feature Scope)

### 3.1 用户认证与文件管理

**用户认证**
- [ ] 邮箱 + 密码注册
- [ ] JWT 双 Token 机制 (Access Token 15min + Refresh Token 7d)
- [ ] 密码强度校验、加密存储 (bcrypt)
- [ ] 角色基础权限 (超级管理员 / 部门管理员 / 普通用户)
- [ ] 登录失败限制（5次/15min）

**文件管理**
- [ ] 文件上传（支持分片上传，单文件最大 10GB）
- [ ] 断点续传（记录分片状态，支持从断点恢复）
- [ ] 文件下载（流式下载，支持 Range 请求）
- [ ] 文件夹 CRUD（创建、重命名、移动、删除）
- [ ] 目录树导航（懒加载子节点）
- [ ] 文件搜索（按文件名、类型、上传时间）
- [ ] 批量操作（批量下载 ZIP、批量移动/删除）
- [ ] 文件元数据（大小、类型、MD5、上传时间、修改时间）

### 3.2 文件预览

- [ ] 图片预览（JPEG、PNG、GIF、WebP、SVG），支持缩略图与全屏预览
- [ ] 视频预览（MP4、WebM），支持流式播放与进度拖拽
- [ ] 文档预览（PDF、DOCX、XLSX、PPTX），服务端转图片/HTML 渲染
- [ ] 文本预览（TXT、Markdown、代码文件），语法高亮
- [ ] 音频预览（MP3、WAV），支持在线播放

### 3.3 文件分享

- [ ] 生成分享链接（支持文件、文件夹分享）
- [ ] 密码保护（可选设置 4-6 位提取码）
- [ ] 有效期设置（1小时 / 1天 / 7天 / 30天 / 永久 / 自定义）
- [ ] 访问次数限制
- [ ] 分享管理（查看 / 撤销已创建的分享）
- [ ] 分享预览页面（无需登录，支持密码验证）

### 3.4 回收站

- [ ] 删除文件自动进入回收站
- [ ] 回收站文件列表查询
- [ ] 文件恢复（恢复到原始路径，路径冲突时提示）
- [ ] 永久删除（不可逆操作，需二次确认）
- [ ] 自动清理策略（回收站文件保留 30 天后自动清理）

---

## 4. 项目结构 (Project Structure)

### 4.1 仓库划分

```
# 前端仓库: web-frontend
web-frontend/
├── src/
│   ├── app/                    # Next.js App Router 页面
│   │   ├── (auth)/             # 认证相关页面 (登录/注册)
│   │   ├── (dashboard)/        # 主控制台页面
│   │   │   ├── files/          # 文件管理
│   │   │   ├── shares/         # 分享管理
│   │   │   ├── trash/          # 回收站
│   │   │   └── admin/          # 管理后台
│   │   └── share/[code]/       # 分享预览页 (无需登录)
│   ├── components/             # 公共组件
│   │   ├── ui/                 # 基础 UI 组件
│   │   ├── file/               # 文件相关组件 (FileTable, FileCard...)
│   │   ├── upload/             # 上传组件 (Uploader, ChunkUploader...)
│   │   ├── preview/            # 预览组件 (ImagePreview, VideoPreview...)
│   │   ├── animations/         # 动画组件 (AnimatePresence, PageTransition...)
│   │   └── layout/             # 布局组件 (Sidebar, Header, Breadcrumb...)
│   ├── hooks/                  # 自定义 Hooks
│   ├── lib/                    # 工具函数
│   │   ├── api/                # API 请求封装 (按模块划分)
│   │   ├── utils/              # 通用工具 (格式化、校验...)
│   │   └── constants/          # 常量定义
│   ├── stores/                 # Zustand 状态管理
│   ├── types/                  # TypeScript 类型定义
│   └── styles/                 # 全局样式
├── public/                     # 静态资源
├── tests/                      # 测试文件
├── next.config.js
├── tailwind.config.ts
├── tsconfig.json
├── Dockerfile
└── package.json

# 后端仓库: server-backend
server-backend/
├── src/
│   ├── modules/                # NestJS 功能模块
│   │   ├── auth/               # 认证模块
│   │   │   ├── auth.controller.ts
│   │   │   ├── auth.service.ts
│   │   │   ├── auth.module.ts
│   │   │   ├── dto/
│   │   │   ├── guards/
│   │   │   └── strategies/     # JWT, Local 策略
│   │   ├── users/              # 用户模块
│   │   ├── files/              # 文件模块
│   │   ├── folders/            # 文件夹模块
│   │   ├── shares/             # 分享模块
│   │   ├── trash/              # 回收站模块
│   │   ├── preview/            # 预览模块
│   │   └── admin/              # 管理模块
│   ├── common/                 # 公共能力
│   │   ├── decorators/         # 自定义装饰器
│   │   ├── filters/            # 异常过滤器
│   │   ├── interceptors/       # 拦截器 (日志、转换...)
│   │   ├── pipes/              # 管道 (校验、转换...)
│   │   └── middleware/         # 中间件
│   ├── infrastructure/         # 基础设施层
│   │   ├── database/           # Prisma 服务、迁移
│   │   ├── storage/            # rustfs 存储适配器
│   │   ├── cache/              # Redis 缓存
│   │   └── queue/              # BullMQ 队列
│   ├── config/                 # 配置管理
│   └── main.ts                 # 应用入口
├── prisma/
│   ├── schema.prisma           # 数据模型
│   └── migrations/             # 数据库迁移文件
├── tests/                      # 测试文件
│   ├── unit/
│   ├── integration/
│   └── e2e/
├── Dockerfile
├── docker-compose.yml          # 本地开发环境
├── tsconfig.json
└── package.json
```

### 4.2 数据库模型 (Core)

```prisma
model User {
  id            String    @id @default(uuid())
  email         String    @unique
  passwordHash  String
  name          String
  avatarUrl     String?
  role          Role      @default(USER)
  department    String?
  quotaBytes    BigInt    @default(10737418240)  // 默认 10GB
  usedBytes     BigInt    @default(0)
  isActive      Boolean   @default(true)
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
  
  files         File[]
  shares        Share[]
}

model File {
  id            String    @id @default(uuid())
  name          String
  originalName  String
  mimeType      String
  sizeBytes     BigInt
  md5Hash       String?
  storagePath   String              // rustfs 存储路径
  status        FileStatus @default(UPLOADING)
  parentId      String?             // 父文件夹 ID
  userId        String
  user          User     @relation(fields: [userId], references: [id])
  isDeleted     Boolean   @default(false)
  deletedAt     DateTime?
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
  
  parent        File?    @relation("FileTree", fields: [parentId], references: [id])
  children      File[]   @relation("FileTree")
  chunks        Chunk[]
  shares        Share[]
}

model Chunk {
  id            String    @id @default(uuid())
  fileId        String
  file          File      @relation(fields: [fileId], references: [id])
  chunkIndex    Int
  sizeBytes     Int
  storagePath   String
  isUploaded    Boolean   @default(false)
  createdAt     DateTime  @default(now())
  
  @@unique([fileId, chunkIndex])
}

model Share {
  id            String    @id @default(uuid())
  code          String    @unique       // 分享码
  fileId        String
  file          File      @relation(fields: [fileId], references: [id])
  userId        String
  user          User      @relation(fields: [userId], references: [id])
  password      String?                 // 提取码 (bcrypt)
  expireAt      DateTime?
  maxAccesses   Int?
  accessCount   Int       @default(0)
  isRevoked     Boolean   @default(false)
  createdAt     DateTime  @default(now())
}

enum Role {
  SUPER_ADMIN
  DEPT_ADMIN
  USER
}

enum FileStatus {
  UPLOADING
  COMPLETED
  FAILED
}
```

---

## 5. API 设计 (概要)

### 5.1 API 路由规范

```
Base URL: /api/v1

认证前缀: /api/v1/auth
├── POST   /register            # 注册
├── POST   /login               # 登录
├── POST   /refresh             # 刷新 Token
└── POST   /logout              # 登出

文件前缀: /api/v1/files
├── POST   /upload/init         # 初始化分片上传
├── POST   /upload/chunk        # 上传分片
├── POST   /upload/complete     # 完成上传（合并分片）
├── GET    /                    # 文件列表（支持分页、排序、搜索）
├── GET    /:id                 # 文件详情
├── GET    /:id/download        # 下载文件
├── PATCH  /:id                 # 更新文件信息（重命名等）
├── DELETE /:id                 # 删除文件（移入回收站）
├── POST   /batch-delete        # 批量删除
├── POST   /batch-download      # 批量下载（ZIP）
├── POST   /:id/move            # 移动文件
└── POST   /:id/copy            # 复制文件

文件夹前缀: /api/v1/folders
├── POST   /                    # 创建文件夹
├── GET    /                    # 获取目录树
├── GET    /:id/children        # 获取子节点
├── PATCH  /:id                 # 更新文件夹
└── DELETE /:id                 # 删除文件夹

分享前缀: /api/v1/shares
├── POST   /                    # 创建分享
├── GET    /                    # 我的分享列表
├── GET    /:code               # 获取分享信息（公开，验证密码）
├── GET    /:code/download      # 下载分享的文件
├── DELETE /:id                 # 撤销分享
└── PATCH  /:id                 # 更新分享设置

回收站前缀: /api/v1/trash
├── GET    /                    # 回收站列表
├── POST   /:id/restore         # 恢复文件
├── DELETE /:id/permanent       # 永久删除
└── DELETE /empty               # 清空回收站
```

### 5.2 通用响应格式

```typescript
// 成功响应
{
  "code": 0,
  "message": "success",
  "data": { ... },
  "timestamp": 1718000000000
}

// 错误响应
{
  "code": 40001,
  "message": "文件不存在",
  "error": "FILE_NOT_FOUND",
  "timestamp": 1718000000000
}

// 分页响应
{
  "code": 0,
  "message": "success",
  "data": {
    "items": [...],
    "total": 100,
    "page": 1,
    "pageSize": 20,
    "totalPages": 5
  }
}
```

---

## 6. 命令 (Commands)

### 6.1 前端开发命令

```bash
# 安装依赖
pnpm install

# 启动开发服务器
pnpm dev                    # http://localhost:3000

# 构建生产版本
pnpm build

# 启动生产服务器
pnpm start

# 代码检查
pnpm lint

# 代码格式化
pnpm format

# 单元测试
pnpm test

# E2E 测试
pnpm test:e2e

# 类型检查
pnpm type-check
```

### 6.2 后端开发命令

```bash
# 安装依赖
pnpm install

# 启动开发服务器 (热重载)
pnpm start:dev              # http://localhost:8080

# 构建生产版本
pnpm build

# 启动生产服务器
pnpm start:prod

# 数据库迁移
pnpm prisma:migrate         # 执行迁移
pnpm prisma:generate        # 生成 Prisma Client
pnpm prisma:seed            # 填充种子数据

# 代码检查
pnpm lint

# 代码格式化
pnpm format

# 单元测试
pnpm test

# E2E 测试
pnpm test:e2e

# API 文档生成
pnpm swagger                # http://localhost:8080/api-docs
```

### 6.3 Docker 开发环境

```bash
# 启动基础设施（PostgreSQL + Redis + rustfs）
docker compose up -d

# 停止所有服务
docker compose down

# 查看日志
docker compose logs -f
```

---

## 7. 代码风格 (Code Style)

### 7.1 通用原则

- **语言**：所有代码、注释、文档使用**英文**；Commit Message 使用英文；仅面向用户的 UI 文本使用中文
- **命名规范**：
  - 文件/文件夹：`kebab-case`（如 `file-upload.service.ts`）
  - 类/接口/类型：`PascalCase`（如 `FileUploadService`）
  - 变量/函数/方法：`camelCase`（如 `uploadFile`）
  - 常量：`UPPER_SNAKE_CASE`（如 `MAX_FILE_SIZE`）
  - 数据库表/列：`snake_case`（Prisma 映射到 `camelCase` 的 TS 属性）
- **函数长度**：单个函数不超过 **50 行**；复杂逻辑拆分为小函数
- **文件长度**：单个文件不超过 **500 行**；超出则拆分模块
- **类型安全**：禁用 `any`，使用 `unknown` + 类型守卫；若必要使用 `any` 需注释原因

### 7.2 前端规范

- **组件**：优先使用函数组件 + Hooks；一个文件一个组件（导出主组件）
- **状态管理**：UI 状态用 Zustand；服务端数据用 TanStack Query；避免冗余状态
- **样式**：使用 Tailwind CSS 优先；复杂样式抽取为组件；避免内联 style
- **路由**：使用 Next.js App Router；页面组件默认为 Server Component；交互组件标记 `'use client'`
- **错误处理**：使用 Error Boundary 包裹页面级组件；API 错误统一由 Axios 拦截器处理
- **动画**：遵循 7.2.1 动画交互设计规范；禁止使用 CSS `transition` 硬编码（统一走 Framer Motion）

#### 7.2.1 动画交互设计规范 (Framer Motion)

> 目标：打造**流畅、有质感、不打扰**的企业级交互动效体系。动画是功能性的——它引导注意力、提供反馈、建立空间感，而非纯粹的装饰。

##### 动画设计原则

| 原则 | 说明 | 反例 |
|------|------|------|
| **功能性** | 每个动画服务于一个 UX 目的：反馈操作、引导层级、揭示隐藏信息 | 无意义的弹跳/旋转装饰 |
| **克制** | 默认短促轻量（≤300ms）；仅在关键场景使用强调动画 | 所有元素都在动，用户疲劳 |
| **一致** | 同类交互使用相同的 duration/ease/variant | 登录页面弹簧曲线，主页用 ease-in-out |
| **性能** | 仅对 `transform` 和 `opacity` 做动画；避免触发 layout paint | 动画 `width`/`height` 导致 reflow |
| **可访问** | 尊重 `prefers-reduced-motion`；提供 `useReducedMotion()` hook 降级 | 无视用户系统偏好强制播放动画 |

##### 动画令牌 (Design Tokens) — 全局统一常量

```typescript
// lib/constants/motion-tokens.ts
export const motionTokens = {
  duration: {
    instant:  0.1,   // 即时反馈（hover 变色、checkbox 勾选）
    fast:     0.15,  // 快速过渡（tooltip 出现、dropdown 展开）
    normal:   0.25,  // 标准过渡（页面切换、模态框进出、列表重排）
    slow:     0.4,   // 强调动画（hero 入场、空状态插画）
    reveal:   0.6,   // 叙事型动画（onboarding 引导、大文件上传完成庆祝）
  },
  ease: {
    default:    [0.4, 0, 0.2, 1],    // Material Design 标准曲线（非对称加速）
    decelerate: [0.0, 0, 0.2, 1],    // 快速进入、平滑减速（元素入场）
    accelerate: [0.4, 0, 1, 1],       // 平滑加速、快速离开（元素退场）
    sharp:      [0.4, 0, 0.6, 1],    // 对称曲线（循环动画、loading）
    spring:     { stiffness: 300, damping: 30, mass: 0.8 },  // 弹性交互（拖拽释放）
    bounce:     { stiffness: 400, damping: 15 },             // 弹跳强调（上传成功）
  },
} as const;
```

##### 变体模板 (Reusable Variants)

```typescript
// lib/constants/motion-variants.ts
import { Variants } from 'framer-motion';

export const variants: Record<string, Variants> = {
  // 淡入 + 上移 — 列表项、卡片入场
  fadeInUp: {
    hidden:  { opacity: 0, y: 16 },
    visible: { opacity: 1, y: 0 },
    exit:    { opacity: 0, y: -8 },
  },
  // 淡入 + 缩放 — 模态框、对话框入场
  fadeInScale: {
    hidden:  { opacity: 0, scale: 0.95 },
    visible: { opacity: 1, scale: 1 },
    exit:    { opacity: 0, scale: 0.95 },
  },
  // 水平滑动 — 侧边栏、抽屉面板
  slideInRight: {
    hidden:  { x: '100%' },
    visible: { x: 0 },
    exit:    { x: '100%' },
  },
  // 列表交错 — 容器 stagger + 子项延迟
  staggerList: {
    visible: {
      transition: { staggerChildren: 0.05, delayChildren: 0.1 },
    },
  },
  // 展开/折叠 — 手风琴、文件夹树节点
  expandCollapse: {
    hidden:  { height: 0, opacity: 0 },
    visible: { height: 'auto', opacity: 1 },
    exit:    { height: 0, opacity: 0 },
  },
};
```

##### 场景动画矩阵

| 交互场景 | 变体 | duration | ease | 关键行为 |
|---------|------|----------|------|---------|
| 页面路由切换 | `fadeInUp` | `normal` (0.25s) | `default` | 使用 `AnimatePresence` 包裹 `layout.tsx`；`mode="wait"` 确保退出→进入顺序 |
| 文件列表加载 | `staggerList` + `fadeInUp` | `normal` | `default` | 容器 stagger 0.05s/项；仅首屏 20 项播放动画 |
| 文件夹展开/折叠 | `expandCollapse` | `fast` (0.15s) | `default` | `AnimatePresence` + `layout` 属性自动处理平滑高度过渡 |
| 模态框/对话框 | `fadeInScale` | `normal` (0.25s) | `decelerate` | 背景遮罩单独 fade 0.2s；`exit` 使用 `accelerate` |
| 右键菜单/下拉 | `fadeInScale` | `fast` (0.15s) | `decelerate` | 从点击位置 `originX/originY` 展开 |
| 文件拖拽排序 | `layout` prop | — | `spring` | 使用 `Reorder.Group` + `layoutId` 保持 DOM 连续性 |
| 上传进度条 | 自定义 | — | `default` | `width` 动画；完成时绿色脉冲 `scale:[1,1.02,1]` |
| 文件拖拽悬停区 | 自定义 | `fast` | `default` | 拖入时边框发光 + 背景色过渡；使用 `whileDrag` / `whileHover` |
| Toast 通知 | `fadeInUp` + `slideInRight` | `normal` | `decelerate` | 从右侧滑入；自动 dismiss 时 `exit` 使用 `accelerate` |
| 空状态插画 | `fadeInScale` | `slow` (0.4s) | `bounce` | 轻微弹跳强调；仅在首次且延迟 0.3s 后触发 |
| 分享链接生成 | `fadeInScale` | `slow` (0.4s) | `bounce` | 复制按钮脉冲反馈 + 链接卡片入场 |
| 文件预览全屏 | `fadeInScale` + 手势 | `normal` | `default` | pinch-zoom / pan 手势；背景变黑过渡 0.3s |
| 批量选择模式 | 自定义 | `fast` | `default` | 复选框 stagger 出现；工具栏从顶部滑入 |

##### 可访问性 (Accessibility)

```typescript
// hooks/use-reduced-motion.ts
import { useReducedMotion } from 'framer-motion';

export function useAccessibleMotion() {
  const prefersReduced = useReducedMotion();
  
  return {
    // 当用户开启「减少动效」时，禁用所有非必要动画
    shouldAnimate: !prefersReduced,
    // 降级后的 duration（直接跳到终态）
    duration: prefersReduced ? 0 : undefined,
  };
}
```

##### 性能约束

- ❌ 禁止对 `width` / `height` / `box-shadow` / `filter:blur()` 做动画（触发 layout/paint）
- ✅ 仅动画 `transform`（translate/scale/rotate）+ `opacity`（纯合成层动画，60fps）
- ✅ 列表超过 50 项时关闭 stagger 动画（仅对前 20 项播放）
- ✅ 对 `layout` 动画的容器添加 `layoutScroll` 以防止滚动跳跃
- ✅ 使用 `will-change` 提前提升合成层（仅在动画开始前设置，结束后移除）

### 7.3 后端规范

- **模块化**：每个功能模块独立目录，包含 controller / service / module / dto / tests
- **依赖注入**：使用 NestJS DI 容器；避免 Service 之间的循环依赖
- **DTO 校验**：使用 `class-validator` + `class-transformer`；每个 API 有独立的 DTO
- **异常处理**：使用 NestJS 内置异常类；统一由 Global Exception Filter 格式化输出
- **日志**：使用 Winston；区分 log / warn / error 级别；关键操作记录审计日志

---

## 8. 测试策略 (Testing Strategy)

### 8.1 测试金字塔

```
        ┌───────┐
        │  E2E  │  10% — 关键用户路径
        ├───────┤
        │ 集成   │  30% — API 端点、数据库操作
        ├───────┤
        │  单元  │  60% — Service、Utils、Hooks
        └───────┘
```

### 8.2 前端测试

| 层级 | 工具 | 覆盖目标 |
|------|------|----------|
| 单元测试 | Vitest + React Testing Library | Hooks、工具函数、组件逻辑 |
| 集成测试 | Vitest + MSW (Mock Service Worker) | 页面交互流程 |
| E2E | Playwright | 核心用户路径（登录→上传→预览→分享→删除→恢复） |

### 8.3 后端测试

| 层级 | 工具 | 覆盖目标 |
|------|------|----------|
| 单元测试 | Jest | Service 方法、工具函数、Guards/Pipes |
| 集成测试 | Jest + Supertest | API 端点、数据库 CRUD、认证流程 |
| E2E | Jest + Supertest | 完整 API 调用链路 |

### 8.4 测试要求

- **覆盖率目标**：整体 ≥ 80%；核心业务逻辑 ≥ 90%
- **PR 门禁**：所有测试必须通过；新增功能必须有对应测试
- **测试命名**：`describe('ModuleName')` → `it('should do something when condition')`
- **测试数据**：使用 Factory/Faker 生成；禁止依赖其他测试的状态

---

## 9. 边界与约束 (Boundaries)

### 9.1 始终遵循 (Always)

- ✅ 所有 API 请求必须经过认证（公开分享接口除外）
- ✅ 文件操作前必须校验用户权限（归属 + 角色）
- ✅ 敏感数据（密码、Token）必须加密存储/传输
- ✅ API 响应格式统一，错误码全局唯一
- ✅ 所有文件操作记录审计日志
- ✅ 使用环境变量管理配置（禁止硬编码）
- ✅ 代码提交前通过 lint + test

### 9.2 需先确认 (Ask First)

- ⚠️ 新增第三方依赖（评估体积、许可证、维护状态）
- ⚠️ 数据库 Schema 变更（需评估兼容性与数据迁移方案）
- ⚠️ 存储后端切换（需评估 rustfs 接口兼容性）
- ⚠️ 引入新的微服务或基础设施组件
- ⚠️ 性能优化中的激进改动（如缓存策略变更）

### 9.3 禁止事项 (Never)

- ❌ 禁止在前端存储明文密码或敏感 Token
- ❌ 禁止直接操作数据库绕过 Service 层
- ❌ 禁止在生产环境使用 `console.log`（使用 Winston）
- ❌ 禁止提交包含密钥/密码/Token 的代码
- ❌ 禁止跳过测试门禁直接合并 PR
- ❌ 禁止使用已被标记为 deprecated 的 API 或依赖
- ❌ 禁止在 Controller 中编写业务逻辑（保持薄 Controller）

---

## 10. 分阶段交付计划

### Phase 1 — 基础搭建 (Week 1-2)
- 项目脚手架搭建（前后端）
- 数据库设计与初始化
- 用户注册/登录/鉴权
- rustfs 存储适配器对接

### Phase 2 — 核心文件管理 (Week 3-4)
- 文件上传（分片上传 + 断点续传）
- 文件下载（流式传输）
- 文件夹 CRUD + 目录树
- 文件搜索

### Phase 3 — 预览与分享 (Week 5-6)
- 文件预览（图片、视频、文档、文本、音频）
- 文件分享（链接生成、密码保护、有效期）

### Phase 4 — 回收站与完善 (Week 7-8)
- 回收站功能
- 批量操作
- 管理后台（用户管理、配额管理）
- 性能优化与安全加固

---

## 11. 附录

### A. rustfs 存储适配器接口（待确认）

```typescript
interface StorageAdapter {
  /** 上传文件流，返回存储路径 */
  upload(input: UploadInput): Promise<UploadResult>;
  
  /** 下载文件流 */
  download(path: string, range?: Range): Promise<ReadableStream>;
  
  /** 删除文件 */
  delete(path: string): Promise<void>;
  
  /** 获取文件元数据 */
  stat(path: string): Promise<FileStat>;
  
  /** 检查文件是否存在 */
  exists(path: string): Promise<boolean>;
}
```

### B. 环境变量清单

```env
# 前端
NEXT_PUBLIC_API_BASE_URL=http://localhost:8080/api/v1
NEXT_PUBLIC_PREVIEW_URL=http://localhost:8080/preview

# 后端
NODE_ENV=development
PORT=8080
DATABASE_URL=postgresql://user:password@localhost:5432/clouddrive
REDIS_URL=redis://localhost:6379
JWT_ACCESS_SECRET=xxx
JWT_REFRESH_SECRET=xxx
RUSTFS_ENDPOINT=http://localhost:9100
RUSTFS_ACCESS_KEY=xxx
RUSTFS_SECRET_KEY=xxx
PREVIEW_MAX_FILE_SIZE=52428800  # 50MB
UPLOAD_CHUNK_SIZE=5242880       # 5MB
```

---

> **下一步**：请审阅本规范书，确认以下事项：
> 1. rustfs 的接口定义是否需要调整？
> 2. MVP 功能范围是否完整？
> 3. 数据库模型是否满足需求？
> 4. 分阶段交付计划的时间安排是否合理？
>
> 确认后我们将进入下一阶段：**基础设施搭建与项目脚手架初始化**。
