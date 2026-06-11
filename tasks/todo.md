# 任务清单 (TODO)

> 状态: `[ ]` 待开始 | `[~]` 进行中 | `[x]` 已完成 | `[!]` 阻塞

---

## Phase 1 — 基础设施与认证 (Week 1-2)

### 🏁 Checkpoint P1: 能注册/登录，看到带导航布局的空控制台

#### 后端 (server-backend)

- [ ] **T1.1 后端脚手架搭建**
  - [ ] 初始化 NestJS 项目 (`nest new server-backend`)
  - [ ] 配置 ESLint + Prettier + Husky
  - [ ] 配置环境变量 (`@nestjs/config`)
  - [ ] 编写 `docker-compose.yml` (PostgreSQL 16 + Redis 7)
  - [ ] 集成 Swagger (`@nestjs/swagger`)
  - [ ] 配置 Winston 日志
  - **验证**: `pnpm start:dev` 成功，`/api-docs` 可访问

- [ ] **T1.2 数据库设计与初始化**
  - [ ] 编写 Prisma Schema (User, File, Chunk, Share, 枚举)
  - [ ] 执行初始迁移 `pnpm prisma:migrate`
  - [ ] 生成 Prisma Client
  - [ ] 编写种子数据脚本 (SUPER_ADMIN + 测试用户)
  - **验证**: 数据库表结构与 SPEC 4.2 一致

- [ ] **T1.3 后端 Auth 模块**
  - [ ] 创建 `src/modules/auth/` 模块 (controller + service + module)
  - [ ] 实现 `POST /auth/register` (邮箱+密码，bcrypt，密码强度校验)
  - [ ] 实现 `POST /auth/login` (返回 Access + Refresh Token)
  - [ ] 实现 `POST /auth/refresh` (刷新 Token)
  - [ ] 实现 `POST /auth/logout` (Token 黑名单 Redis)
  - [ ] 实现 JWT Strategy + Local Strategy (Passport)
  - [ ] 实现 JwtAuthGuard (全局守卫 + 公开路由白名单 IS_PUBLIC_KEY)
  - [ ] 实现登录失败限制 (Redis 计数器，5次/15min)
  - [ ] 实现统一响应拦截器 (`TransformInterceptor`)
  - [ ] 实现全局异常过滤器 (`HttpExceptionFilter`)
  - [ ] DTO + class-validator 校验
  - [ ] 编写单元测试: AuthService (register/login/refresh)
  - [ ] 编写集成测试: Auth API 全流程
  - **验证**: curl 注册→登录→访问受保护端点→过期刷新 全链路

#### 前端 (web-frontend)

- [ ] **T1.4 前端脚手架搭建**
  - [ ] 初始化 Next.js 14 项目 (`create-next-app --app --ts --tailwind`)
  - [ ] 配置 TypeScript strict mode
  - [ ] 安装 + 配置 Shadcn UI
  - [ ] 配置 ESLint + Prettier + Husky
  - [ ] 创建 Axios 实例 (baseURL + 请求拦截器附 Token + 响应拦截器处理 401 刷新)
  - **验证**: `pnpm dev` 启动，`pnpm lint` 通过

- [ ] **T1.5 前端动画基础设施**
  - [ ] 创建 `src/lib/constants/motion-tokens.ts` (duration + ease 全部令牌)
  - [ ] 创建 `src/lib/constants/motion-variants.ts` (fadeInUp, fadeInScale, slideInRight, staggerList, expandCollapse)
  - [ ] 创建 `src/hooks/use-reduced-motion.ts`
  - [ ] 创建 `src/components/animations/page-transition.tsx` (AnimatePresence + mode="wait")
  - [ ] 创建 `src/components/animations/stagger-container.tsx` (staggerChildren 包装器)
  - **验证**: 导入无 TS 错误，动画 token 值与 SPEC 一致

- [ ] **T1.6 前端布局与认证页**
  - [ ] 创建 `src/components/layout/sidebar.tsx` (导航菜单 + 用户信息 + 折叠动画)
  - [ ] 创建 `src/components/layout/header.tsx` (搜索入口 + 通知 + 用户下拉)
  - [ ] 创建 `src/components/layout/breadcrumb.tsx`
  - [ ] 创建 `src/app/(auth)/login/page.tsx` (登录表单 + 表单校验 + 动画)
  - [ ] 创建 `src/app/(auth)/register/page.tsx` (注册表单)
  - [ ] 创建 `src/app/(dashboard)/layout.tsx` (布局壳 + Token 校验 + 路由守卫)
  - [ ] 创建 `src/stores/auth-store.ts` (Zustand: user, tokens, login, logout, refreshToken)
  - [ ] 创建 `src/lib/api/auth.ts` (auth API 函数: register, login, refresh, logout)
  - [ ] 创建 `src/hooks/use-auth.ts` (组合 auth-store + TanStack Query mutation)
  - **验证**: 登录→获取 Token→跳转控制台→刷新页面 Token 保持→登出清除

---

## Phase 2 — 核心文件管理 (Week 3-4)

### 🏁 Checkpoint P2: 能上传文件、浏览目录、下载文件、搜索

#### 后端

- [ ] **T2.1 Storage 适配器 + Files 模块**
  - [ ] 定义 `StorageAdapter` 接口 (upload/download/delete/stat/exists)
  - [ ] 实现 `RustfsAdapter` (对接 rustfs HTTP API)
  - [ ] 创建 `src/modules/files/` 模块
  - [ ] 实现 `POST /files/upload/init` (创建 File 记录 + Chunk 记录，状态 UPLOADING)
  - [ ] 实现 `POST /files/upload/chunk` (接收分片 → rustfs → 更新 Chunk.isUploaded)
  - [ ] 实现 `POST /files/upload/complete` (校验全部分片 → 合并 → status=COMPLETED)
  - [ ] 实现 `GET /files` (分页 + 排序 + 搜索 + parentId 过滤 + userId 隔离)
  - [ ] 实现 `GET /files/:id` (文件详情)
  - [ ] 实现 `GET /files/:id/download` (流式下载，支持 Range)
  - [ ] 实现 `PATCH /files/:id` (重命名)
  - [ ] 实现 `DELETE /files/:id` (移入回收站: isDeleted=true, deletedAt=now)
  - [ ] 编写单元测试: FilesService (uploadFlow, paginate, download)
  - [ ] 编写集成测试: 上传→下载→MD5 校验
  - **验证**: 上传 100MB 文件 (5MB×20 分片)→列表查询→下载校验一致

- [ ] **T2.2 Folders 模块**
  - [ ] 创建 `src/modules/folders/` 模块
  - [ ] 实现 `POST /folders` (创建文件夹，mimeType="folder")
  - [ ] 实现 `GET /folders` (递归目录树)
  - [ ] 实现 `GET /folders/:id/children` (懒加载直接子节点)
  - [ ] 实现 `PATCH /folders/:id` (重命名)
  - [ ] 实现 `DELETE /folders/:id` (级联删除子文件/文件夹)
  - [ ] 编写单元测试 + 集成测试
  - **验证**: 创建文件夹→上传到文件夹→目录树正确→删除级联生效

#### 前端

- [ ] **T2.3 前端文件列表与导航**
  - [ ] 创建 `src/components/file/file-table.tsx` (表格视图，列: 名称/大小/类型/时间/操作)
  - [ ] 实现 stagger 入场动画 (前 20 项)
  - [ ] 创建 `src/components/file/file-card.tsx` (网格卡片视图)
  - [ ] 实现视图切换按钮 (表格/网格，带图标过渡动画)
  - [ ] 创建 `src/components/file/file-context-menu.tsx` (右键菜单，fadeInScale)
  - [ ] 创建 `src/hooks/use-files.ts` (TanStack Query: 列表/分页/排序/搜索)
  - [ ] 创建 `src/lib/api/files.ts` (文件 API 封装)
  - [ ] 创建 `src/app/(dashboard)/files/page.tsx` (文件管理主页，组合以上组件)
  - **验证**: 文件列表加载，切换文件夹更新列表+面包屑，右键菜单弹出

- [ ] **T2.4 前端上传组件**
  - [ ] 创建 `src/lib/utils/chunk-uploader.ts` (init→chunks→complete 流程 + 断点续传状态恢复)
  - [ ] 创建 `src/stores/upload-store.ts` (Zustand: 队列、进度、暂停/恢复/取消)
  - [ ] 创建 `src/components/upload/upload-button.tsx`
  - [ ] 创建 `src/components/upload/upload-dialog.tsx` (模态框，fadeInScale)
  - [ ] 创建 `src/components/upload/upload-progress.tsx` (进度条 width 动画 + 完成脉冲)
  - [ ] 创建 `src/components/upload/upload-dropzone.tsx` (拖拽区域，whileDrag 发光边框)
  - **验证**: 拖拽文件→进度条动效→完成→列表自动刷新 (TanStack Query invalidate)

- [ ] **T2.5 前端文件夹树与文件操作**
  - [ ] 创建 `src/components/folder/folder-tree.tsx` (侧边栏树，expandCollapse 动画，懒加载)
  - [ ] 创建 `src/components/folder/new-folder-dialog.tsx`
  - [ ] 实现拖拽移动 (Framer Motion Reorder + layout prop + layoutScroll)
  - [ ] 实现内联重命名 (双击→输入框→回车确认)
  - [ ] 实现文件下载 (Axios stream → Blob → `<a>` download)
  - **验证**: 目录树展开/折叠平滑，拖拽文件夹到新位置，重命名实时更新

- [ ] **T2.6 前端搜索**
  - [ ] 创建 `src/components/file/file-search.tsx` (搜索输入框 + 300ms 防抖)
  - [ ] 实现搜索结果高亮 (文件名匹配部分)
  - [ ] 实现类型过滤器 (图片/视频/文档/其他)
  - [ ] 实现日期排序切换
  - **验证**: 输入关键词→300ms 后发起搜索→结果列表更新→过滤器生效

---

## Phase 3 — 预览与分享 (Week 5-6)

### 🏁 Checkpoint P3: 能预览 5 种文件类型、创建和访问分享链接

#### 后端

- [ ] **T3.1 Preview 模块**
  - [ ] 创建 `src/modules/preview/` 模块
  - [ ] 实现图片缩略图生成 (BullMQ 异步: rustfs → sharp → 缩略图 → redis 缓存路径)
  - [ ] 实现 `GET /preview/image/:id` (返回缩略图或原图流)
  - [ ] 实现 `GET /preview/video/:id` (返回视频流，Range 支持)
  - [ ] 实现 `GET /preview/text/:id` (返回文本内容 + 自动检测编码)
  - [ ] 实现 `GET /preview/audio/:id` (返回音频流)
  - [ ] 实现 `GET /preview/document/:id` (Office→HTML 转换，BullMQ 异步 + Redis 缓存)
  - **验证**: 上传各类型文件→预览 API 返回正确内容

- [ ] **T3.2 Shares 模块**
  - [ ] 创建 `src/modules/shares/` 模块
  - [ ] 实现 `POST /shares` (生成 8 位随机 code，可选密码/有效期/次数)
  - [ ] 实现 `GET /shares` (我的分享列表，分页)
  - [ ] 实现 `GET /shares/:code` (公开接口，密码验证 + 过期检查 + 次数校验)
  - [ ] 实现 `GET /shares/:code/download` (公开下载，次数+1)
  - [ ] 实现 `PATCH /shares/:id` (修改密码/有效期/次数限制)
  - [ ] 实现 `DELETE /shares/:id` (撤销分享)
  - [ ] 编写单元测试 + 集成测试
  - **验证**: 创建分享→获取分享码→匿名访问→密码验证→下载

#### 前端

- [ ] **T3.3 前端预览组件**
  - [ ] 创建 `src/components/preview/preview-dialog.tsx` (统一入口，MIME 类型分发，fadeInScale)
  - [ ] 创建 `src/components/preview/image-preview.tsx` (全屏 + pinch-zoom + pan + 左右切换 + 缩略图导航)
  - [ ] 创建 `src/components/preview/video-preview.tsx` (video.js 或原生 + 自定义控制栏)
  - [ ] 创建 `src/components/preview/document-preview.tsx` (iframe 渲染 HTML + 加载状态)
  - [ ] 创建 `src/components/preview/text-preview.tsx` (Shiki 语法高亮 + 行号 + 复制)
  - [ ] 创建 `src/components/preview/audio-preview.tsx` (波形可视化 + 播放/暂停/进度)
  - [ ] 创建 `src/hooks/use-preview.ts` (预览状态管理 + 键盘快捷键: Esc 关闭, ← → 切换)
  - **验证**: 点击每种类型文件→对应预览组件→exit 动画关闭

- [ ] **T3.4 前端分享功能**
  - [ ] 创建 `src/components/share/share-create-dialog.tsx` (密码/有效期/次数设置，bounce 动画)
  - [ ] 创建 `src/lib/api/shares.ts` (分享 API 封装)
  - [ ] 创建 `src/app/(dashboard)/shares/page.tsx` (分享管理: 列表/复制链接/编辑/撤销)
  - [ ] 创建 `src/app/share/[code]/page.tsx` (公开页: 密码验证→文件信息→预览→下载)
  - [ ] 创建 `src/lib/utils/clipboard.ts` (一键复制 + Toast)
  - **验证**: 创建分享→复制链接→匿名窗口→密码验证→预览+下载

---

## Phase 4 — 回收站与完善 (Week 7-8)

### 🏁 Checkpoint P4: 完整功能闭环 + 管理后台 + 性能达标

#### 后端

- [ ] **T4.1 Trash 模块**
  - [ ] 创建 `src/modules/trash/` 模块
  - [ ] 实现 `GET /trash` (查询 isDeleted=true 的文件，分页)
  - [ ] 实现 `POST /trash/:id/restore` (isDeleted=false，路径冲突返回 409)
  - [ ] 实现 `DELETE /trash/:id/permanent` (rustfs 物理删除 + DB 记录删除 + 审计日志)
  - [ ] 实现 `DELETE /trash/empty` (批量永久删除)
  - [ ] 实现 30 天自动清理 (BullMQ Repeatable Job，每天凌晨执行)
  - **验证**: 删除→回收站查看→恢复→删除→30天自动清理

- [ ] **T4.2 批量操作 + Admin 模块**
  - [ ] 实现 `POST /files/batch-delete` (批量软删除)
  - [ ] 实现 `POST /files/batch-download` (Archiver ZIP 流式打包)
  - [ ] 实现 `POST /files/:id/move` (修改 parentId)
  - [ ] 创建 `src/modules/admin/` 模块
  - [ ] 实现 `GET /admin/users` (用户列表，分页+搜索)
  - [ ] 实现 `PATCH /admin/users/:id` (禁用/启用/修改角色/配额)
  - [ ] 实现 `GET /admin/stats` (总文件数/总大小/按用户统计)
  - **验证**: 批量选 10 文件→批量删除→批量下载 ZIP 正确；禁用用户无法登录

#### 前端

- [ ] **T4.3 前端回收站**
  - [ ] 创建 `src/app/(dashboard)/trash/page.tsx` (回收站列表 + 恢复/删除按钮)
  - [ ] 实现恢复路径冲突提示对话框 (AlertDialog + 选择新名称/新位置)
  - [ ] 实现永久删除二次确认 (红色警告样式 + fadeInScale 模态框)
  - [ ] 实现清空回收站 (确认 + 进度)
  - **验证**: 恢复文件回原路径，永久删除有二次确认

- [ ] **T4.4 前端批量操作**
  - [ ] 实现文件多选模式 (每行复选框，全选/取消全选)
  - [ ] 实现批量操作工具栏 (stagger 入场 + slideIn 动画)
  - [ ] 实现批量下载 (显示 ZIP 打包进度 + Toast 通知)
  - [ ] 实现批量移动 (FolderPicker 目标选择器)
  - **验证**: 勾选多文件→工具栏出现→批量下载→浏览器下载 ZIP

- [ ] **T4.5 前端管理后台**
  - [ ] 创建 `src/app/(dashboard)/admin/users/page.tsx` (用户表格: 列表/搜索/禁用/角色/配额)
  - [ ] 创建 `src/app/(dashboard)/admin/stats/page.tsx` (图表仪表盘: 存储趋势/用户活跃度)
  - [ ] 实现角色权限控制 (仅 SUPER_ADMIN 可见管理菜单入口)
  - **验证**: SUPER_ADMIN 见管理菜单→禁用用户→该用户无法登录

- [ ] **T4.6 性能优化与动效打磨**
  - [ ] 前端:
    - [ ] 文件列表 >200 项启用虚拟滚动 (TanStack Virtual)
    - [ ] 图片缩略图懒加载 + blur 占位符
    - [ ] Framer Motion `layout` 动画审查 (移除触发 paint 的动画)
    - [ ] `will-change` 按需启用/移除
    - [ ] >50 项列表关闭 stagger
    - [ ] 空状态插画 (fadeInScale + bounce，首次延迟 0.3s)
    - [ ] 骨架屏 (Skeleton) 替代 Spinner
  - [ ] 后端:
    - [ ] 文件列表查询 DB 索引优化 (userId + parentId + name 复合索引)
    - [ ] Redis 缓存热点目录树 (TTL 5min)
    - [ ] 预览结果 Redis 缓存 (TTL 1h)
  - **验证**: 1000 文件列表 <500ms；60fps 滚动；Lighthouse >90

- [ ] **T4.7 E2E 测试**
  - [ ] 编写 Playwright 全流程测试:
    - [ ] 注册新用户 → 登录
    - [ ] 上传测试文件 (不同 MIME 类型)
    - [ ] 预览图片/视频/文档/文本/音频
    - [ ] 创建文件夹 → 移动文件到文件夹
    - [ ] 搜索文件
    - [ ] 创建分享链接 (密码+有效期)
    - [ ] 匿名窗口访问分享链接 → 输入密码 → 下载
    - [ ] 删除文件 → 回收站查看 → 恢复文件
    - [ ] 永久删除 → 确认文件消失
    - [ ] 批量操作 (多选→批量删除)
  - **验证**: `pnpm test:e2e` 全流程通过

---

## 最终验收清单

| # | 验证项 | 状态 |
|---|--------|------|
| 1 | 注册→登录→上传 10GB→下载校验 MD5 | [ ] |
| 2 | 1000 文件列表加载 <500ms | [ ] |
| 3 | 图片/视频/文档/文本/音频预览正常 | [ ] |
| 4 | 分享链接+密码→匿名下载 | [ ] |
| 5 | 删除→回收站→恢复→永久删除 | [ ] |
| 6 | 30 天自动清理定时任务 | [ ] |
| 7 | 全部 API 单元/集成测试通过 | [ ] |
| 8 | 前端 E2E 全流程通过 | [ ] |
| 9 | Framer Motion 动画 60fps | [ ] |
| 10 | `prefers-reduced-motion` 降级正常 | [ ] |
