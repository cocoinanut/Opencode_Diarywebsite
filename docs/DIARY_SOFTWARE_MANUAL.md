# Cocoinanut Diary 软件手册

## 1. 文档目的

本手册说明 `opencode` 项目中 `/diary` 功能的产品范围、技术架构、数据模型、运行流程、部署配置、维护方式和后续开发约定。

该文档是 Diary 功能的独立软件手册。后续任何涉及 `/diary`、日记数据层、Markdown 编辑、图片上传、日记认证、SQLite schema 或相关部署方式的改动，都必须同步更新本手册。

## 2. 维护约定

当后续更改 Diary 功能时，请同时检查并更新本文件：

- 新增、删除或修改路由时，更新“路由结构”。
- 修改 SQLite 表结构、字段语义、迁移逻辑时，更新“数据模型”和“迁移策略”。
- 修改认证方式、cookie、环境变量时，更新“认证与隐私”。
- 修改 Markdown 编辑、预览或图片上传能力时，更新“Markdown 与图片”。
- 修改部署、备份、恢复、运行命令时，更新“部署与运维”。
- 修改用户工作流时，更新“功能流程”。

建议在相关代码 commit 中一并提交本手册变更，避免文档与实现漂移。

## 3. 系统概览

Diary 是一个挂载在 `cocoinanut.com/diary` 下的私人生活记录空间，用于记录两个人的愿望清单、吵架分歧、日记随笔、奇妙想法和未来规划。

当前实现基于同一个 Next.js 应用，与 `/draw` 游戏并列存在：

```text
cocoinanut.com/draw
cocoinanut.com/diary
```

高层设计：

- 框架：Next.js App Router
- 语言：TypeScript
- UI：React + Tailwind CSS
- 图标：`lucide-react`
- 数据库：SQLite
- SQLite 驱动：`better-sqlite3`
- Markdown 渲染：`react-markdown`
- GFM 支持：`remark-gfm`
- Markdown 扩展：`remark-breaks`、`remark-math`、`rehype-raw`、`rehype-sanitize`、`rehype-katex`
- 图片存储：本地 `public/uploads/diary`
- 认证方式：共享密码 `DIARY_PASSWORD` + 身份 cookie + httpOnly session cookie

## 4. 功能范围

登录页和日记顶部导航提供 `English` / `中文` 切换。默认为简体中文，偏好保存在浏览器 Cookie（`cocoinanut-locale`）中，与 `/draw` 共用，不改变页面 URL 或 SQLite 数据。

界面、日期和未自定义的默认日记本名称与描述会随语言变化。现有日记、用户自定义内容和已保存的 AI 结果不翻译；英文模式下新生成的 AI 结果会要求模型使用英语。维护新界面文案时，请同步补齐 `src/lib/messages.ts` 中的英文译文。

当前 Diary 功能包含：

- `/diary` 私密入口
- 共享密码登录
- Harvey/Coco 身份选择
- 默认日记本初始化
- 日记本列表
- 新建自定义日记本
- 编辑日记本
- 归档、恢复和永久删除日记本
- 已归档日记本列表
- 按日记本查看条目列表
- 全文搜索
- 草稿列表
- 日记本内按状态筛选
- 新建日记
- 编辑日记
- 删除日记
- 在已发布的日记下发表评论；登录后可删除自己的评论
- Markdown 正文书写
- Markdown 预览
- GFM 基础语法支持
- 图片上传
- 图片压缩
- 图片附件管理
- 自动生成 Markdown 图片语法
- 自动备份脚本
- AI 助手
- 未来规划时间线 agent
- 愿望清单规划 agent
- 分歧复盘 agent
- AI artifact 人工确认后导入结构化工具
- 结构化愿望清单与完成状态
- 未来计划时间线
- 分歧复盘模板
- 标签、作者、心情、日期、草稿状态

当前暂不包含：

- 完整多用户权限模型
- 云端对象存储
- 导出 PDF/Markdown 包
- 回收站

## 5. 路由结构

Diary 页面路由：

```text
src/app/diary/page.tsx
src/app/diary/ai/page.tsx
src/app/diary/conflict-reviews/page.tsx
src/app/diary/drafts/page.tsx
src/app/diary/login/page.tsx
src/app/diary/media/page.tsx
src/app/diary/search/page.tsx
src/app/diary/timeline/page.tsx
src/app/diary/wishes/page.tsx
src/app/diary/notebooks/archived/page.tsx
src/app/diary/notebooks/new/page.tsx
src/app/diary/[notebookSlug]/page.tsx
src/app/diary/[notebookSlug]/settings/page.tsx
src/app/diary/[notebookSlug]/new/page.tsx
src/app/diary/[notebookSlug]/entries/[entryId]/page.tsx
src/app/diary/[notebookSlug]/entries/[entryId]/edit/page.tsx
```

Diary API 路由：

```text
src/app/api/diary/uploads/route.ts
```

共享认证相关 server actions：

```text
src/app/diary/login/actions.ts
```

核心功能模块：

```text
src/features/diary/actions.ts
src/features/diary/ai/
src/features/diary/defaults.ts
src/features/diary/format.ts
src/features/diary/repository.ts
src/features/diary/structured-actions.ts
src/features/diary/components/
```

基础库：

```text
src/lib/db.ts
src/lib/diary-auth.ts
```

## 6. 模块职责

### 6.1 `src/lib/db.ts`

职责：

- 打开 SQLite 数据库
- 默认使用 `data/diary.db`
- 创建数据库目录
- 开启 WAL journal mode
- 开启 SQLite busy timeout，短暂写锁会等待后重试
- 开启 synchronous NORMAL，配合 WAL 降低写入阻塞
- 开启 foreign key
- 执行内联迁移
- 在开发环境和 PM2 生产环境复用数据库连接

默认数据库路径：

```text
data/diary.db
```

如果设置了 `DATABASE_URL=file:/some/path/diary.db`，则使用该路径。

### 6.2 `src/lib/diary-auth.ts`

职责：

- 读取 `DIARY_PASSWORD`
- 校验共享密码
- 生成 HMAC session token
- 设置和清除 httpOnly cookie
- 在服务端页面和 API 中校验登录状态

cookie 名称：

```text
cocoinanut-diary-session
cocoinanut-diary-identity
```

cookie path：

```text
/
```

session token 使用 `DIARY_PASSWORD` 对固定 payload `diary` 做 HMAC-SHA256 生成。更换 `DIARY_PASSWORD` 会使旧 cookie 失效。

说明：

- cookie path 必须是 `/`，因为 Diary 页面在 `/diary`，但图片上传 API 在 `/api/diary/uploads`。
- 如果 cookie path 只设置成 `/diary`，浏览器不会把 cookie 发送给 `/api/diary/uploads`，插入图片会被 API 判断为未登录。
- `cocoinanut-diary-identity` 保存当前身份 slug，例如 `harvey` 或 `coco`。
- 退出登录时会同时清除当前 `/` cookie、身份 cookie 和早期版本的 `/diary` cookie。

### 6.3 `src/features/diary/defaults.ts`

职责：

- 定义默认日记本
- 首次访问 Diary 时 upsert 默认日记本

默认日记本：

```text
wishlist   愿望清单
conflicts  吵架分歧
journal    日记随笔
ideas      奇妙的想法
future     未来规划
```

### 6.4 `src/features/diary/repository.ts`

职责：

- 封装 Diary 的 SQLite 读写
- 创建日记本
- 更新日记本
- 归档、恢复和永久删除日记本
- 查询日记本列表
- 查询日记本详情
- 创建、更新、删除日记
- 搜索日记
- 查询草稿
- 同步标签
- 同步搜索索引
- 创建图片附件记录
- 查询和删除图片附件
- 保存日记时把 Markdown 中引用的图片绑定到日记
- 创建、完成和失败 AI job
- 保存 AI artifact
- 读取指定日记本的正文给 agent 使用
- 管理结构化愿望清单
- 管理未来计划时间线
- 管理分歧复盘模板
- 记录结构化条目的 AI artifact 来源
- 生成日记摘要

页面和 server actions 不直接写 SQL，统一通过 repository 操作数据。

### 6.5 `src/features/diary/actions.ts`

职责：

- 提供表单使用的 server actions
- 执行登录校验
- 解析 `FormData`
- 调用 repository
- 执行 `revalidatePath`
- 保存成功后 redirect 到目标页面

### 6.6 `src/features/diary/structured-actions.ts`

职责：

- 提供愿望清单、未来时间线和分歧复盘使用的 server actions
- 执行登录校验
- 解析 `FormData`
- 调用 repository 的结构化工具读写函数
- 从 AI artifact 导入愿望、时间线节点或分歧复盘
- 执行 `revalidatePath`
- 保存成功后 redirect 回对应工具页面

### 6.7 `src/features/diary/components/EntryForm.tsx`

职责：

- 新建/编辑日记表单
- 管理 Markdown 正文 state
- 提供书写/预览 tab
- 提供常用 Markdown 插入按钮
- 调用图片上传 API
- 将返回的 Markdown 图片语法插入到光标位置

### 6.8 `src/features/diary/components/MarkdownPreview.tsx`

职责：

- 使用 `react-markdown` 渲染正文
- 使用 `remark-gfm` 支持 GFM 语法
- 使用 `remark-breaks` 支持软换行
- 使用 `remark-math` 和 `rehype-katex` 支持数学公式
- 使用 `rehype-raw` 和 `rehype-sanitize` 支持安全 HTML
- 自定义标题、列表、任务列表、引用、代码、表格、链接、图片、分隔线样式

## 7. 数据模型

SQLite schema 由 `src/lib/db.ts` 内联迁移创建。

### 7.1 `schema_migrations`

记录已经执行过的迁移。

```text
id          TEXT PRIMARY KEY
applied_at  TEXT
```

### 7.2 `diary_users`

身份表。

```text
id          TEXT PRIMARY KEY
slug        TEXT UNIQUE
name        TEXT
color       TEXT
created_at  TEXT
```

默认身份：

```text
harvey  Harvey
coco    Coco
```

说明：

- 当前仍使用一个共享密码控制访问。
- 身份用于标记当前是谁在写，不是完整权限隔离账号。

### 7.3 `diary_notebooks`

日记本表。

```text
id           TEXT PRIMARY KEY
slug         TEXT UNIQUE
name         TEXT
description  TEXT
icon         TEXT
color        TEXT
sort_order   INTEGER
created_at   TEXT
updated_at   TEXT
archived_at  TEXT NULL
```

说明：

- `slug` 用于 URL 路径。
- `sort_order` 控制展示顺序。
- 默认日记本通过 slug 做 upsert。
- `archived_at` 不为空时代表日记本已归档，默认首页不会展示。
- 永久删除日记本会通过 foreign key cascade 删除关联日记。

### 7.4 `diary_entries`

日记条目表。

```text
id           TEXT PRIMARY KEY
notebook_id  TEXT
title        TEXT
content      TEXT
excerpt      TEXT
mood         TEXT
author       TEXT
author_user_id TEXT NULL
status       TEXT
entry_date   TEXT
created_at   TEXT
updated_at   TEXT
```

说明：

- `content` 保存 Markdown 原文。
- `excerpt` 从 Markdown 正文中提取纯文本摘要。
- `status` 当前支持 `published` 和 `draft`。
- `author_user_id` 保存 Harvey/Coco 身份，历史日记可为空。
- `entry_date` 是用户选择的日记日期，不一定等于创建时间。
- 删除日记本时，对应日记通过 foreign key cascade 删除。

### 7.5 `diary_tags`

标签表。

```text
id          TEXT PRIMARY KEY
name        TEXT UNIQUE
created_at  TEXT
```

### 7.6 `diary_entry_tags`

日记与标签的多对多关系表。

```text
entry_id  TEXT
tag_id    TEXT
```

主键：

```text
(entry_id, tag_id)
```

### 7.7 `diary_attachments`

附件表。

```text
id          TEXT PRIMARY KEY
entry_id    TEXT NULL
url         TEXT
type        TEXT
caption     TEXT
original_name TEXT
storage_path  TEXT
size_bytes    INTEGER
width         INTEGER NULL
height        INTEGER NULL
created_at  TEXT
```

说明：

- 当前图片上传会先创建附件记录。
- 正文中实际通过 Markdown 图片 URL 引用图片。
- 保存日记时会扫描正文中的 `/uploads/diary/...` 图片 URL，并把对应附件绑定到该日记。
- 附件库位于 `/diary/media`，支持查看全部图片和未绑定图片。

### 7.8 `diary_entries_search`

日记搜索索引表。

```text
entry_id     TEXT PRIMARY KEY
notebook_id  TEXT
title        TEXT
body         TEXT
tags         TEXT
updated_at   TEXT
```

说明：

- 创建和更新日记时会同步该表。
- 删除日记时通过 foreign key cascade 删除对应索引。
- 当前搜索使用稳定的 SQLite `LIKE` 查询，覆盖标题、正文、摘要和标签。
- 后续可以在该表基础上增加 AI 关键词或升级到 FTS5。

### 7.9 `diary_ai_jobs`

AI 任务表。

```text
id          TEXT PRIMARY KEY
type        TEXT
status      TEXT
input_json  TEXT
result_json TEXT
error       TEXT
created_at  TEXT
updated_at  TEXT
```

### 7.10 `diary_ai_artifacts`

AI 输出表。

```text
id           TEXT PRIMARY KEY
job_id       TEXT NULL
type         TEXT
title        TEXT
content_json TEXT
markdown     TEXT
created_at   TEXT
```

说明：

- agent 输出保存为 artifact，不会自动覆盖原始日记。
- 页面 `/diary/ai` 会展示最近的 AI artifacts。

### 7.11 `diary_knowledge_chunks`

知识库片段表，预留给后续可检索知识库。

```text
id          TEXT PRIMARY KEY
source      TEXT
title       TEXT
content     TEXT
created_at  TEXT
```

当前分歧复盘 agent 会读取本地文件：

```text
content/relationship-knowledge/conflict-repair.md
```

### 7.12 `diary_wishes`

结构化愿望清单表。

```text
id           TEXT PRIMARY KEY
title        TEXT
description  TEXT
status       TEXT
priority     TEXT
target_date  TEXT
source_artifact_id TEXT NULL
created_at   TEXT
updated_at   TEXT
```

说明：

- 页面路由是 `/diary/wishes`。
- `status` 当前支持 `open`、`planned`、`done`。
- `priority` 当前支持 `low`、`medium`、`high`。
- `target_date` 为空字符串时代表未设定日期。
- `source_artifact_id` 不为空时，代表该愿望由某份 AI artifact 人工确认后导入。

### 7.13 `diary_timeline_items`

未来计划时间线表。

```text
id           TEXT PRIMARY KEY
title        TEXT
description  TEXT
target_date  TEXT
status       TEXT
source       TEXT
source_artifact_id TEXT NULL
created_at   TEXT
updated_at   TEXT
```

说明：

- 页面路由是 `/diary/timeline`。
- `status` 当前支持 `planned`、`in-progress`、`done`。
- `source` 当前支持 `manual` 和 `ai`。
- `source_artifact_id` 不为空时，代表该节点由某份 AI artifact 人工确认后导入。

### 7.14 `diary_conflict_reviews`

分歧复盘模板表。

```text
id                 TEXT PRIMARY KEY
title              TEXT
situation          TEXT
feelings           TEXT
needs              TEXT
repair_actions     TEXT
next_conversation  TEXT
status             TEXT
source_artifact_id TEXT NULL
created_at         TEXT
updated_at         TEXT
```

说明：

- 页面路由是 `/diary/conflict-reviews`。
- `status` 当前支持 `open` 和 `repaired`。
- 表单按事实、感受、需要、修复动作和下次沟通拆分保存。
- 复盘模板不替代原始日记，原始分歧仍建议写入 `conflicts` 日记本。
- `source_artifact_id` 不为空时，代表该复盘由某份 AI artifact 人工确认后导入。

### 7.15 `diary_entry_comments`

保存日记评论：`id` 是主键，`entry_id` 关联 `diary_entries.id`，`author_user_id` 关联 `diary_users.id`，`body` 是纯文本，`created_at` 保存 UTC 时间。按 `entry_id, created_at, id` 建索引并按发表时间升序展示。删除日记（包括永久删除所属日记本）会通过外键级联删除评论。

迁移 `20261117000000_add_diary_entry_comments` 会在应用打开 SQLite 时自动执行，无需手工建表。评论存在同一个 SQLite 文件中，因此现有数据库备份会一并保存评论。

## 8. 迁移策略

当前没有使用 Prisma 或外部 migration CLI。迁移逻辑在 `src/lib/db.ts` 中：

1. 打开 SQLite。
2. 创建 `schema_migrations`。
3. 读取已经应用的 migration id。
4. 对未应用的 migration 执行 SQL。
5. 成功后写入 `schema_migrations`。

开发环境会复用 SQLite 连接。`getDb()` 即使返回已经打开的连接，也会重新检查 `schema_migrations` 并补跑未应用的 migration，避免 Next.js 热更新后出现代码已更新但表结构未更新的问题。

新增迁移时：

1. 在 `MIGRATIONS` 数组末尾追加新的 migration。
2. 使用唯一递增 id，例如 `20260606000000_add_diary_search_index`。
3. 不要修改已经发布到生产的旧 migration SQL。
4. 在本地删除测试数据库或使用备份副本验证迁移。
5. 更新本手册的数据模型章节。

## 9. 认证与隐私

Diary 是私人内容，不能开放给匿名访问。

当前认证方式：

- 环境变量 `DIARY_PASSWORD` 配置共享密码。
- 登录页位于 `/diary/login`。
- 登录时选择 Harvey 或 Coco。
- 登录成功后设置 httpOnly session cookie 和 identity cookie。
- 受保护页面通过 `requireDiaryAuth()` 进行服务端校验。
- 上传 API 通过 `isDiaryAuthenticated()` 校验。

必需环境变量：

```bash
DIARY_PASSWORD=your_shared_password
```

可选环境变量：

```bash
DATABASE_URL=file:/absolute/path/to/diary.db
OPENROUTER_AI_FAST_MODEL=deepseek/deepseek-v4-flash
OPENROUTER_AI_BALANCED_MODEL=deepseek/deepseek-v3.2
OPENROUTER_AI_REASONING_MODEL=deepseek/deepseek-r1
```

注意：

- 如果未配置 `DIARY_PASSWORD`，登录入口会显示配置提示并禁止登录。
- 更换 `DIARY_PASSWORD` 会使旧登录 cookie 失效。
- Harvey/Coco 当前是记录身份，不是权限隔离边界。
- 当前没有完整账号权限模型和操作审计。
- 生产环境必须使用 HTTPS，避免密码和 cookie 在网络中明文传输。

## 10. Markdown 与图片

### 10.1 Markdown 正文

日记正文以 Markdown 原文保存到 `diary_entries.content`。

支持：

- 标题
- 段落
- 加粗、斜体等基础 Markdown
- 列表
- 引用
- 行内代码和代码块
- 链接
- 图片
- 表格
- 任务列表
- 删除线
- 脚注
- 自动链接
- 软换行
- 数学公式
- 安全 HTML

Markdown 渲染在：

```text
src/features/diary/components/MarkdownPreview.tsx
```

说明：

- 数学公式由 KaTeX 渲染。
- HTML 会经过 `rehype-sanitize` 清洗后再渲染，不允许任意脚本。
- 编辑器提供常用 Markdown 插入按钮，但正文仍保存 Markdown 原文。

### 10.2 图片上传

上传 API：

```text
POST /api/diary/uploads
```

上传限制：

- 需要 Diary 登录 cookie
- 最大 8MB
- 支持 PNG、JPG、WEBP、GIF
- 非 GIF 图片会压缩为 WebP
- 最大边长限制为 2200px，较小图片不会被放大

存储路径：

```text
public/uploads/diary/YYYY/MM/<uuid>.<ext>
```

返回 JSON：

```json
{
  "markdown": "![alt](/uploads/diary/2026/06/file.png)",
  "url": "/uploads/diary/2026/06/file.png",
  "width": 1600,
  "height": 1200,
  "sizeBytes": 123456
}
```

编辑器会把 `markdown` 插入到当前光标位置。

## 11. AI 与 Agent

AI 入口：

```text
/diary/ai
```

当前 agents：

- 未来时间线：读取 `future` 日记本，整理阶段、日期和不确定性。
- 愿望实现计划：读取 `wishlist` 日记本，拆成下一步、预算、时机和难度。
- 分歧复盘：读取 `conflicts` 日记本，结合本地亲密关系知识库生成复盘建议。

设计约束：

- AI 只读取对应日记本的已记录日记。
- AI 输出保存为 artifact。
- AI 不会自动修改原始日记。
- AI artifact 可以由用户逐条确认后保存到结构化工具。
- 结构化工具保存 `source_artifact_id`，用于从愿望、时间线或复盘反查来源 AI 结果。
- 当前 artifact 只记录一次 agent 运行使用过的日记集合；单条建议还没有精确到 `source_entry_id`。
- OpenRouter 模型通过环境变量配置，默认优先使用 DeepSeek 高性价比模型。
- 分歧复盘不做裁判、不做人格诊断，只整理事实、需要和修复动作。

产品分层：

- 日记本保存原始生活记录和 Markdown 上下文。
- AI 助手从原始记录中生成建议稿。
- 愿望进度、未来时间线和分歧复盘台保存人工确认后的结构化结果。

## 12. 功能流程

### 12.1 登录流程

```mermaid
sequenceDiagram
    participant U as User
    participant B as Browser
    participant N as Next.js

    U->>B: Open /diary
    B->>N: GET /diary
    N->>N: requireDiaryAuth()
    N-->>B: Redirect /diary/login
    U->>B: Enter shared password
    B->>N: POST login server action
    N->>N: verifyDiaryPassword()
    N-->>B: Set httpOnly cookie
    N-->>B: Redirect /diary
```

### 12.2 写日记流程

```mermaid
sequenceDiagram
    participant U as User
    participant B as Browser
    participant A as Server Action
    participant D as SQLite

    U->>B: Fill entry form
    U->>B: Write Markdown
    B->>B: Preview Markdown
    U->>B: Submit
    B->>A: createEntryAction()
    A->>A: requireDiaryAuth()
    A->>D: Insert diary_entries
    A->>D: Sync tags
    A-->>B: Redirect entry page
```

### 12.3 插入图片流程

```mermaid
sequenceDiagram
    participant U as User
    participant B as Browser
    participant API as Upload API
    participant FS as public/uploads
    participant D as SQLite

    U->>B: Select image
    B->>API: POST /api/diary/uploads
    API->>API: Check auth/type/size
    API->>FS: Write image file
    API->>D: Insert attachment record
    API-->>B: Return markdown
    B->>B: Insert markdown at cursor
```

### 12.4 结构化工具流程

```mermaid
sequenceDiagram
    participant U as User
    participant B as Browser
    participant A as Server Action
    participant D as SQLite

    U->>B: Open wishes/timeline/conflict-reviews
    U->>B: Fill structured form
    B->>A: Submit tool action
    A->>A: requireDiaryAuth()
    A->>D: Insert or update structured record
    A-->>B: Revalidate and redirect tool page
```

### 12.5 AI 建议导入流程

```mermaid
sequenceDiagram
    participant U as User
    participant B as Browser
    participant A as Server Action
    participant D as SQLite

    U->>B: Open /diary/ai
    U->>B: Generate or select AI artifact
    B->>B: Show import candidates
    U->>B: Confirm one candidate
    B->>A: Import artifact item action
    A->>A: requireDiaryAuth()
    A->>D: Read diary_ai_artifacts.content_json
    A->>D: Insert structured record with source_artifact_id
    A-->>B: Redirect structured tool page
```

### 12.6 评论流程

1. 登录后打开一篇已发布的日记，在正文底部填写并发表评论。评论不能只含空白，最多 2,000 个字符，按纯文本显示，不解析 Markdown 或 HTML。
2. 署名来自当时登录所选的 Harvey / Coco 身份，而不是日记作者或表单输入。两人都能查看评论，但只有发表评论的身份能删除，删除需要确认。
3. 将日记改回草稿会保留已有评论，但暂停发表评论，直到重新发布。

评论沿用日记的共享密码和身份选择，不是独立账号或额外的访问权限。评论内容不加入日记全文搜索，也不会交给 AI 助手分析。

## 13. 部署与运维

### 13.1 运行命令

安装依赖：

```bash
npm install
```

开发：

```bash
DIARY_PASSWORD=your_password npm run dev
```

生产构建：

```bash
npm run build
```

生产运行：

```bash
DIARY_PASSWORD=your_password npm run start
```

手动备份：

```bash
npm run backup:diary
```

可选备份环境变量：

```bash
DIARY_BACKUP_DIR=backups/diary
DIARY_BACKUP_KEEP=30
```

### 13.2 数据文件

默认 SQLite 数据库：

```text
data/diary.db
```

WAL 模式下可能同时存在：

```text
data/diary.db-wal
data/diary.db-shm
```

图片上传目录：

```text
public/uploads/diary
```

### 13.3 备份

至少需要备份：

```text
data/diary.db
data/diary.db-wal
data/diary.db-shm
public/uploads/diary
```

项目提供自动打包脚本：

```bash
npm run backup:diary
```

默认行为：

- 备份 `data/diary.db*`
- 备份 `public/uploads/diary`
- 输出到 `backups/diary`
- 默认保留最近 30 份备份

建议在低流量时执行备份。更保守的方式是先停止应用进程，再执行备份。

停机备份示例：

```bash
pm2 stop opencode
npm run backup:diary
pm2 start opencode
```

### 13.4 恢复

恢复时：

1. 停止应用进程。
2. 还原 `data/diary.db*`。
3. 还原 `public/uploads/diary`。
4. 启动应用进程。
5. 打开 `/diary` 验证数据。

### 13.5 `database is locked` 排查

SQLite 报 `database is locked` 不一定是数据库文件权限问题。常见原因：

- PM2 或残留 Node 进程同时写入同一个 `diary.db`。
- 数据库文件、`data/` 目录、`diary.db-wal` 或 `diary.db-shm` 的 owner 不是运行 PM2 的用户。
- 短时间内同时触发多个写入动作，SQLite 只允许单写者。

生产环境建议：

- PM2 使用单实例 fork 模式运行本项目。
- `data/`、`public/uploads/` 和 `backups/` 由运行 PM2 的用户拥有。
- 不要用 `chmod 777` 暴力放权；优先使用 `chown` 修复 owner。

服务器排查命令：

```bash
cd /var/www/opencode
pm2 list
sudo lsof data/diary.db data/diary.db-wal data/diary.db-shm
ls -ld data public/uploads backups
ls -l data/diary.db*
```

如果 PM2 是 `ubuntu` 用户运行，推荐权限修复：

```bash
cd /var/www/opencode
pm2 stop opencode
sudo chown -R ubuntu:ubuntu data public/uploads backups
find data public/uploads backups -type d -exec chmod 775 {} \;
find data public/uploads backups -type f -exec chmod 664 {} \;
pm2 start opencode
pm2 save
```

代码层面，`src/lib/db.ts` 会：

- 复用同一个 SQLite 连接，减少生产环境中重复打开连接造成的锁竞争。
- 设置 `busy_timeout` 为 15 秒，短暂写锁会等待而不是立刻失败。
- 使用 WAL + synchronous NORMAL，提高读写并发下的稳定性。

## 14. 安全考虑

当前积极方面：

- Diary 页面默认需要登录。
- cookie 是 httpOnly。
- 生产环境 cookie 使用 secure。
- 上传 API 需要登录。
- 上传 API 限制文件类型和大小。
- 上传图片会压缩。
- AI 输出不会自动覆盖原始日记。
- SQLite 数据库不提交到 Git。

当前缺口：

- 共享密码不是完整账号系统。
- 没有失败登录限流。
- 没有 CSRF token。
- 没有操作审计。
- 图片没有病毒扫描。
- AI 结果可能不准确，需要人工判断。
- Markdown 链接允许跳转外部站点。

后续增强建议：

- 增加登录限流。
- 增加 CSRF 防护。
- 图片迁移到对象存储。

## 15. 测试与验证

常规检查：

```bash
npm run lint
npx tsc --noEmit
npm run build
```

手动验证清单：

- `/draw` 仍可访问。
- 未登录访问 `/diary` 会跳转 `/diary/login`。
- 未配置 `DIARY_PASSWORD` 时登录页显示配置提示。
- 配置 `DIARY_PASSWORD` 后可以登录。
- 登录时可以选择 Harvey 或 Coco。
- 顶部导航显示当前身份。
- 新建日记默认作者为当前身份。
- `/diary` 显示默认日记本。
- 可以新建日记本。
- 可以编辑日记本名称、描述、路径和颜色。
- 可以归档日记本，并在已归档页面恢复。
- 可以永久删除日记本。
- 可以在日记本中新建日记。
- 可以搜索标题、正文、摘要和标签。
- 可以打开草稿列表。
- 可以在日记本详情中筛选全部、已记录和草稿。
- Markdown 预览正常。
- Markdown 表格、任务列表、脚注、数学公式、软换行和安全 HTML 渲染正常。
- 编辑器常用 Markdown 插入按钮可用。
- 保存后跳转到日记详情。
- 编辑日记后内容更新。
- 删除日记后返回日记本页面。
- 图片上传后正文插入 `![alt](url)`。
- 上传后的图片在详情页可显示。
- 非 GIF 图片上传后会被压缩为 WebP。
- 图片附件页能查看全部图片和未绑定图片。
- 保存日记后，正文中的图片会绑定到对应日记。
- `/diary/wishes` 可以新增愿望并更新为想要、计划中或已完成。
- `/diary/timeline` 可以新增未来计划节点并更新进展状态。
- `/diary/conflict-reviews` 可以按模板保存复盘并标记修复状态。
- `npm run backup:diary` 可以生成备份包。
- 配置 `OPENROUTER_API_KEY` 后，可以在 `/diary/ai` 生成 AI artifact。
- 未配置 `OPENROUTER_API_KEY` 时，AI 页面会显示错误信息而不是修改数据。
- AI artifact 页面能展示可导入候选项。
- 可以从愿望 AI artifact 保存单条建议到 `/diary/wishes`。
- 可以从时间线 AI artifact 保存单个节点到 `/diary/timeline`。
- 可以从分歧 AI artifact 保存复盘到 `/diary/conflict-reviews`。
- 从 AI 导入的结构化条目能链接回来源 artifact。

## 16. 常见问题

### 16.1 `/diary` 一直跳登录页

检查：

- 是否设置了 `DIARY_PASSWORD`
- 浏览器是否禁用了 cookie
- 生产环境是否使用 HTTPS
- cookie path 是否为 `/`
- 如果插入图片提示未登录，重新退出并登录一次，确保浏览器拿到 path 为 `/` 的新 cookie

### 16.2 登录提示密码不对

检查：

- 服务端进程读到的 `DIARY_PASSWORD` 是否与输入一致
- PM2 或 shell 是否重启后仍保留环境变量
- 是否有多余空格或换行

### 16.3 日记本没有出现

默认日记本由 `/diary` 页面调用 `ensureDefaultNotebooks()` 初始化。

检查：

- SQLite 文件是否可写
- `data/` 目录是否存在写权限问题
- 服务端日志是否有 SQLite 错误

### 16.4 图片上传失败

检查：

- 是否已登录
- 图片是否超过 8MB
- 图片类型是否为 PNG、JPG、WEBP、GIF
- `public/uploads/diary` 是否可写
- Nginx 是否限制了上传体积
- 服务器是否安装了 `sharp` 所需的原生依赖

### 16.5 部署后旧图片 404

检查：

- 是否复制了 `public/uploads/diary`
- Nginx/Next 是否能访问该静态目录
- Markdown 中的 URL 是否仍以 `/uploads/diary/...` 开头

## 17. 后续开发建议

优先级较高：

- 登录失败限流

中期增强：

- 日记导出
- 结构化工具的编辑和删除
- 让 agent 输出单条建议对应的来源 entry id，并写入结构化条目

长期方向：

- 云端对象存储
- Postgres/Supabase 数据层
- 多设备同步和更完整权限模型
- 内容加密或加密备份
