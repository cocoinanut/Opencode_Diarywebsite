# opencode / Cocoinanut AI 全栈项目面试 Q&A

面向岗位：AI 全栈实习生 / AI 应用开发 / LLM Agent 开发  
项目栈：Next.js App Router + TypeScript + React + Tailwind CSS + SQLite + OpenRouter  
推荐定位：个人 AI 全栈应用项目，用来补充简历中 IBM 项目的工程落地侧

---

## 0. 面试主线

### Q1：这个项目一句话怎么讲？

A：opencode 是我做的一个个人 AI 全栈应用，产品名叫 Cocoinanut，包含两个 connected experiences：一个 AI 你画我猜游戏 `/draw`，以及一个私密关系日记系统 `/diary`。项目使用 Next.js、TypeScript、React、SQLite 和 OpenRouter，覆盖前端交互、后端 API、数据库持久化、AI Agent 工作流、结构化 AI 输出、图片上传压缩、搜索、备份和部署。

### Q2：为什么这个项目适合拿来面试 AI 全栈实习生？

A：因为它非常贴近 JD 里的“AI 全栈项目开发与集成、AI 应用系统搭建、模型接口开发、数据处理和可视化展示”。它不是单纯调 API 的 demo，而是一个能实际使用的应用：

- 前端：Next.js App Router、React、Tailwind、Canvas、Markdown editor。
- 后端：Next.js API Routes、Server Actions、认证、文件上传。
- AI：OpenRouter chat completions、多模态图片输入、JSON schema 结构化输出。
- 数据：SQLite、migration、repository layer、AI job/artifact 持久化。
- 产品闭环：AI 结果先保存为 artifact，用户确认后再导入结构化工具。

### Q3：它和 IBM Granite Guardian 项目怎么搭配讲？

A：IBM 项目证明我做过数据处理、异常检测、RAG、Docker 微服务和模型工程化；opencode 则证明我能做完整 AI 全栈产品，从 UI、API、数据库到 AI agent workflow 都能串起来。

面试时可以这样连接：

> IBM 项目偏 AI 数据处理和模型能力工程化，opencode 偏 AI 全栈应用产品化。两个项目共同说明我不只是会训练模型或调用模型，也能把 AI 能力接入真实系统。

### Q4：它没写在简历上，面试时怎么自然引出来？

A：可以在被问“有没有做过全栈/AI 应用/个人项目”时说：

> 除了简历上的项目，我还有一个个人 AI 全栈项目 opencode，可能和这个岗位更直接相关。它是一个 Next.js + TypeScript 应用，包含 AI 你画我猜和 AI 日记 Agent。我在里面做了前端页面、API routes、SQLite 数据模型、OpenRouter 模型调用、JSON schema 结构化输出和 AI artifact 持久化。

不要说得像“临时补材料”，要说成“简历篇幅有限，但这项目和岗位很贴”。

---

## 1. JD 匹配分析

### Q5：它对应 JD 的哪些职责？

A：

1. **参与 AI 全栈项目的前后端开发与集成**  
   opencode 使用 Next.js App Router，同一代码库里有页面、API routes、server actions 和数据层。

2. **搭建和维护 AI 相关应用系统**  
   `/draw` 是多模态 AI 猜图游戏，`/diary` 是 AI agent 日记系统。

3. **模型部署与接口开发，实现 AI 能力工程化落地**  
   OpenRouter API 被封装在服务端，前端不会暴露 API key；AI 输出用 JSON schema 约束。

4. **数据处理、分析及可视化展示**  
   Diary 有 notebooks、entries、tags、attachments、AI jobs、AI artifacts、wishes、timeline、conflict reviews 等数据模型，也有搜索和结构化展示。

5. **功能迭代优化**  
   项目里有 SQLite migration、WAL、busy timeout、图片压缩、Markdown sanitize、备份脚本和 PM2/Nginx 部署说明。

### Q6：这个项目对 JD 的最大亮点是什么？

A：最大亮点是“AI 能力产品化闭环”。模型不是直接把文本吐给用户就结束，而是：

```text
用户内容
-> 选择 agent
-> 收集上下文
-> 调用 OpenRouter
-> JSON schema 强约束输出
-> 保存 AI job 和 artifact
-> 用户人工确认
-> 导入愿望/时间线/复盘等结构化表
```

这很像企业 AI 应用中的 Human-in-the-loop：AI 给建议，人确认后进入业务系统。

### Q7：它和 JD 标签里的 NLP / 数据挖掘 / 深度学习有什么关系？

A：

- NLP：Diary AI agents 对自然语言日记做计划抽取、愿望归纳、冲突复盘。
- 数据挖掘：从非结构化日记中抽取未来计划、愿望、事实、需求和行动项。
- 深度学习：底层使用大模型能力，但项目重点不是训练模型，而是把模型封装成可用的应用系统。
- 大数据工具：这个项目不是 Spark/Hadoop/Hive 场景，数据规模是个人应用级，但数据建模、搜索和结构化抽取思路可以迁移到更大规模。

---

## 2. 系统架构

### Q8：整体架构是什么？

A：

```text
Browser
-> Next.js Pages / React Components
-> Server Actions / API Routes
-> Repository Layer
-> SQLite / Local Files
-> OpenRouter API
```

模块边界：

- `src/app`：路由、页面、layout 和 API handlers。
- `src/features/draw`：画图游戏、canvas、词库、排行榜。
- `src/features/diary`：日记业务、repository、AI agents、components。
- `src/lib`：SQLite、认证等基础设施。
- `content/relationship-knowledge`：本地知识文档。
- `docs`：软件手册和项目结构说明。

### Q9：为什么用 Next.js，而不是前后端分离？

A：这个项目的目标是快速做一个可部署、可维护的个人 AI 应用。Next.js App Router 适合这种场景：

- 页面和 API routes 在一个 repo，开发效率高。
- Server Actions 适合表单提交和数据库操作。
- API key 可以放在服务端，不暴露给浏览器。
- 部署时可以用 PM2 + Nginx 跑一个 Node 服务。

如果以后扩展到团队级应用，可以把 AI service 和 database service 拆出去。

### Q10：项目里有哪些后端接口？

A：主要有三个 API routes：

- `/api/guess`：接收 canvas 图片 data URL，调用 OpenRouter 多模态模型猜图。
- `/api/leaderboard`：读写画图游戏排行榜。
- `/api/diary/uploads`：认证后上传图片，使用 Sharp 压缩并写入附件记录。

Diary 的大部分写操作使用 Next.js Server Actions，例如创建日记、更新状态、运行 AI agent、导入 AI artifact。

---

## 3. AI 你画我猜 `/draw`

### Q11：AI 你画我猜的核心流程是什么？

A：

```text
输入用户名
-> 选择难度
-> 随机生成 3 个候选词
-> 用户选择目标词并作画
-> canvas.toDataURL("image/png")
-> POST /api/guess
-> OpenRouter 多模态模型返回中文猜测
-> 前端归一化比较猜测和目标词
-> 计算得分和时间奖励
-> 写入排行榜
```

### Q12：多模态模型接口怎么实现？

A：`/api/guess` 接收 `{ image }`，然后构造 OpenRouter Chat Completions 请求。message content 里包含两部分：

1. 文本 prompt，要求模型只用中文输出一个猜测。
2. `image_url`，传入 canvas 生成的 PNG data URL。

模型默认是 `google/gemini-2.5-flash`，也可以通过环境变量 `OPENROUTER_MODEL` 覆盖。

### Q13：为什么 API key 放在服务端？

A：OpenRouter API key 是 secret，不能暴露给浏览器。前端只调用自己的 `/api/guess`，服务端 route 读取环境变量 `OPENROUTER_API_KEY` 并向 OpenRouter 发请求。这样可以控制错误处理、模型选择、prompt 和安全边界。

### Q14：prompt 里有哪些约束？

A：prompt 约束模型：

- 用中文回答。
- 只回答物体名称，不解释。
- 只给最有信心的一个猜测。
- 画面太少时回答“我还看不出来，再画一点吧！”。
- 如果画面里出现文字、拼音、英文或答案，提示“不能写字作弊哦，请画出来！”。

这是为了让模型输出可判定，避免输出长解释影响游戏逻辑。

### Q15：Canvas 组件怎么设计？

A：`DrawingCanvas` 用 `<canvas>` 实现绘画，内部用 `Stroke` 作为事实来源：

```ts
interface Stroke {
  points: Point[];
  color: string;
  lineWidth: number;
  isEraser: boolean;
}
```

绘画时增量画线，撤销时从 stroke list 重新绘制。它支持鼠标和触摸事件、颜色、画笔大小、橡皮擦、撤销和清空。

### Q16：为什么撤销基于 stroke，而不是保存像素快照？

A：stroke-based undo 更轻量，也更容易维护。每一笔保存点、颜色、线宽和是否橡皮擦，撤销时删除最后一笔并重绘。相比保存每次 canvas bitmap，它更节省内存，也更符合绘画操作模型。

### Q17：如何判断 AI 猜对了？

A：前端会对模型输出和目标词做归一化：

- 移除非中英文数字字符。
- 转小写。
- 判断 `guess.includes(target)` 或 `target.includes(guess)`。

这样可以容忍模型输出中带一点多余字符，避免完全等号比较太严格。

### Q18：排行榜怎么实现？

A：排行榜按难度保存 top scores。前端通过 `/api/leaderboard` 读写，服务端用 JSON 文件持久化。它不是复杂数据库场景，但足够支持轻量游戏的历史榜单。

---

## 4. Diary 产品与数据模型

### Q19：Diary 系统解决什么问题？

A：Diary 是一个私密关系记录空间，用来记录愿望清单、分歧、日记、想法和未来计划。它不是简单文本编辑器，而是把 Markdown 记录、图片、搜索、AI 总结、结构化工具和备份放在一起。

### Q20：Diary 的核心功能有哪些？

A：

- 密码保护的 `/diary` 区域。
- Harvey/Coco 写作身份。
- 多日记本：wishlist、conflicts、journal、ideas、future。
- Markdown 编辑和预览。
- 图片上传、压缩和 Markdown 插入。
- 标签、心情、作者、日期、草稿。
- 搜索、归档、媒体库。
- Timeline/Wishlist/Conflict 三个 AI agent。
- AI artifact 导入结构化愿望、时间线和复盘。

### Q21：SQLite 数据模型怎么设计？

A：核心表包括：

- `diary_notebooks`：日记本。
- `diary_entries`：日记正文。
- `diary_tags` 和 `diary_entry_tags`：标签和多对多关系。
- `diary_attachments`：图片附件。
- `diary_entries_search`：搜索索引。
- `diary_ai_jobs`：AI 任务状态。
- `diary_ai_artifacts`：AI 输出结果。
- `diary_wishes`：结构化愿望。
- `diary_timeline_items`：未来计划。
- `diary_conflict_reviews`：分歧复盘。

这说明我不是只做页面，而是有完整的数据建模和业务状态设计。

### Q22：为什么写 repository layer？

A：页面和 server actions 不直接写 SQL，而是统一通过 `repository.ts` 操作数据库。好处是：

- SQL 集中管理。
- 类型转换集中处理。
- 页面层更干净。
- 业务操作如创建日记、同步标签、同步搜索索引、绑定图片附件可以放在事务里。

### Q23：SQLite migration 怎么做？

A：`src/lib/db.ts` 里维护了 `MIGRATIONS` 数组。启动时：

1. 创建 `schema_migrations`。
2. 查询已应用 migration id。
3. 对未应用 migration 用 transaction 执行 SQL。
4. 成功后写入 `schema_migrations`。

同时开启：

- `journal_mode = WAL`
- `synchronous = NORMAL`
- `foreign_keys = ON`
- `busy_timeout = 15000`

这保证了本地 SQLite 在开发和 PM2 部署下更稳定。

### Q24：为什么用 SQLite 而不是 Postgres？

A：这是个人应用，数据规模和并发都不高，SQLite 足够简单可靠。它部署成本低，只需要本地文件和备份脚本。为了提高稳定性，我开启了 WAL、busy timeout 和 foreign keys。如果以后多用户并发增长，可以迁移到 Postgres。

---

## 5. Diary AI Agents

### Q25：Diary 里有哪些 AI agent？

A：有三个：

1. **Timeline agent**：从未来规划日记中抽取计划时间线。
2. **Wishlist agent**：把愿望日记转成可执行计划。
3. **Conflict review agent**：结合本地关系修复知识，对分歧日记做温和复盘。

### Q26：Agent 的通用工作流是什么？

A：

```text
requireDiaryAuth()
-> listEntriesForAi(notebookSlug, 40)
-> createAiJob(type, input)
-> call OpenRouter with schema
-> convert result to Markdown
-> finishAiJob(jobId, result)
-> createAiArtifact(...)
-> revalidatePath("/diary/ai")
-> redirect with artifact id
```

失败时会 `failAiJob(jobId, error)`，并把错误返回页面。

### Q27：为什么要保存 AI job？

A：AI 调用可能失败、耗时、结果不稳定。保存 job 可以记录：

- 任务类型。
- 输入范围，例如哪些 entry ids。
- 状态：pending / completed / failed。
- 结果 JSON。
- 错误信息。

这让 AI 功能可追踪，而不是一次性黑盒调用。

### Q28：为什么要保存 AI artifact？

A：artifact 是 AI 输出的持久化结果。它有两个作用：

1. 展示：用户可以在 `/diary/ai` 查看最近 AI 生成内容。
2. 导入：用户确认后，把 artifact 的一部分导入结构化工具。

这个设计避免 AI 直接改写原始日记，也保留了人类确认步骤。

### Q29：为什么 AI 结果不直接覆盖原始数据？

A：这是有意设计。AI 输出可能有误解、幻觉或不合用户意图，所以原始日记是 source of truth，AI 结果只是建议。用户确认后，才导入到愿望、时间线或复盘表里。

这体现了 AI 应用里的 HITL 思路：模型生成建议，人负责确认和落库。

---

## 6. Structured Output / JSON Schema

### Q30：你怎么保证模型输出稳定？

A：用 OpenRouter 的 `response_format: json_schema`。不同 agent 对应不同 schema：

- `timelineSchema`
- `wishlistPlanSchema`
- `conflictReviewSchema`

请求里设置：

```ts
response_format: {
  type: "json_schema",
  json_schema: {
    name: schemaName,
    strict: true,
    schema,
  },
}
```

这样模型必须按指定字段返回 JSON，后端可以解析成 TypeScript 类型。

### Q31：为什么 structured output 很重要？

A：如果 AI 只是返回自然语言，后续很难自动导入数据库。而 structured output 可以直接映射到业务对象：

- timeline items
- wishlist plans
- conflict review fields

这就是 AI 能力工程化的关键：把模型输出变成系统能消费的数据结构。

### Q32：如果模型返回的 JSON 解析失败怎么办？

A：`readJsonContent` 会尝试解析字符串或 content array 中的 text。如果不是可解析 JSON，就抛出错误。上层 `runAgent` 会捕获错误、标记 job failed，并把错误提示传回页面。

如果生产化，我会增加：

- 自动 retry。
- 更细粒度错误分类。
- JSON repair fallback。
- schema validation 日志。

### Q33：为什么按 fast / balanced / reasoning 分模型 tier？

A：不同任务对速度和推理能力要求不同：

- fast：轻量任务，追求低延迟。
- balanced：普通总结和计划。
- reasoning：分歧复盘这类更需要谨慎推理的任务。

代码通过环境变量配置不同模型，例如 `OPENROUTER_AI_REASONING_MODEL`、`OPENROUTER_AI_BALANCED_MODEL`、`OPENROUTER_AI_FAST_MODEL`。

---

## 7. 知识库与 RAG 思路

### Q34：Conflict review agent 有没有用知识库？

A：有。它会读取本地文件：

```text
content/relationship-knowledge/conflict-repair.md
```

然后把知识内容和分歧日记一起放进 prompt。它不是向量检索 RAG，而是轻量的 local knowledge injection，更适合小规模、固定领域知识。

### Q35：为什么不做向量数据库？

A：当前知识库只有一个小型本地文档，直接注入 prompt 更简单稳定。向量数据库适合知识片段很多、需要 top-k retrieval 的场景。这个项目保留了 `diary_knowledge_chunks` 表，后续可以升级到 chunk + embedding + retrieval。

### Q36：如果要升级成 RAG，你会怎么做？

A：

1. 把本地知识文档切成 chunks。
2. 对 chunks 生成 embeddings。
3. 查询时对 diary context 和 user task 生成 query embedding。
4. 检索 top-k chunks 注入 prompt。
5. 加 citation 和 faithfulness check。
6. 把低置信或无检索结果的 case 记录下来，补充知识库。

---

## 8. Markdown、图片与安全

### Q37：Markdown 编辑器有什么功能？

A：支持 Markdown 写作、预览、GFM、任务列表、表格、数学公式、raw HTML sanitization 和图片插入。渲染使用 `react-markdown`，配合 `remark-gfm`、`remark-math`、`rehype-katex`、`rehype-raw`、`rehype-sanitize`。

### Q38：图片上传怎么做？

A：`/api/diary/uploads` 要求登录后才能访问。流程是：

1. 校验是否登录。
2. 校验文件类型，只支持 PNG/JPG/WEBP/GIF。
3. 限制最大 8MB。
4. 用 Sharp 读取图片。
5. 非 GIF 图片自动旋转、限制最大边 2200、压缩成 WebP。
6. 保存到 `public/uploads/diary/YYYY/MM/uuid.webp`。
7. 写入 `diary_attachments`。
8. 返回 Markdown 图片语法给编辑器插入。

### Q39：为什么要压缩图片？

A：日记图片会持续增长，如果直接保存原图，会快速占满磁盘，也影响页面加载。压缩成 WebP 并限制尺寸，可以控制存储和带宽。GIF 保留原格式，因为动图压缩处理更复杂。

### Q40：Markdown raw HTML 有什么安全风险？

A：raw HTML 可能带来 XSS 风险。所以项目用了 `rehype-sanitize` 做安全过滤。这个点面试时可以说明：AI 全栈项目不只是跑通功能，还要注意用户内容渲染安全。

---

## 9. 认证、隐私与部署

### Q41：Diary 认证怎么做？

A：使用共享密码 `DIARY_PASSWORD`。登录时服务端用 HMAC-SHA256 生成 session token，并设置 httpOnly cookie。后续页面和 API 通过 `requireDiaryAuth()` 或 `isDiaryAuthenticated()` 校验。

### Q42：为什么 cookie path 设置成 `/`？

A：因为 diary 页面在 `/diary`，但图片上传 API 在 `/api/diary/uploads`。如果 cookie path 只设成 `/diary`，浏览器不会把 cookie 发给上传 API，导致上传接口判断未登录。所以统一设置 path 为 `/`。

### Q43：隐私方面做了什么？

A：

- 私密 diary 区域需要密码。
- session cookie 是 httpOnly。
- runtime data 不进 Git：`data/`、`public/uploads/`、`backups/`、`.env.local` 都排除。
- README 里提醒发布截图前检查隐私内容、API key 和个人信息。

### Q44：项目如何部署？

A：目标是 Node.js + PM2 + Nginx：

```bash
npm ci
npm run build
pm2 start npm --name opencode -- start
pm2 save
```

Nginx 负责反向代理和 TLS，PM2 负责 Node 进程管理。SQLite 数据和上传目录需要确保运行用户有权限。

### Q45：备份怎么做？

A：项目有 `scripts/backup-diary.mjs`，通过 `npm run backup:diary` 备份 SQLite 数据和上传图片。个人应用里备份非常重要，因为 SQLite 和本地 uploads 都是核心数据资产。

---

## 10. 面试高频追问

### Q46：你这个项目最难的技术点是什么？

A：最难的是把 AI 输出变成可靠业务数据。直接让模型生成自然语言很容易，但要进入真实系统，需要解决几个问题：

- 输入上下文如何组织。
- 输出格式如何稳定。
- AI 任务失败如何记录。
- AI 结果如何保存和追踪。
- 用户如何确认后导入。
- 如何避免 AI 直接污染原始数据。

所以我设计了 AI job + JSON schema + artifact + manual import 的链路。

### Q47：如果面试官问“这是不是只是调 OpenRouter API”，怎么回答？

A：

> 不是。OpenRouter 只是模型提供方，项目的工程重点是如何把模型能力接入系统。比如我做了多模态图片输入、JSON schema 结构化输出、AI job 状态记录、artifact 持久化、人工确认导入、SQLite 数据模型、认证、图片上传压缩和前端交互。真正的难点是模型输出和业务系统之间的工程化闭环。

### Q48：如果模型输出错了怎么办？

A：

1. AI 结果先保存为 artifact，不直接覆盖原始日记。
2. 用户人工确认后才能导入结构化工具。
3. JSON schema 限制输出结构，减少格式错误。
4. 失败时记录 job failed 和 error。

如果继续优化，可以加重试、人工反馈按钮、模型输出评分和版本记录。

### Q49：如何处理大模型幻觉？

A：

- 对分歧复盘 agent，system prompt 明确要求“不裁判谁对谁错，不做人格诊断，只整理事实、感受、需要和修复动作”。
- 对 timeline agent，要求“只基于给定内容推断，不要编造具体日期”。
- 输出先作为 artifact，不直接写入结构化业务表。
- 用户确认后再导入。

这相当于用 prompt 约束 + structured output + human confirmation 控制风险。

### Q50：为什么 AI artifact 比直接生成 Markdown 更好？

A：Markdown 适合展示，但 artifact 同时保存了 `content_json` 和 `markdown`。`content_json` 方便程序导入结构化表，`markdown` 方便用户阅读。这样兼顾 machine-readable 和 human-readable。

### Q51：如果要把这个项目商业化，你会优先改什么？

A：

1. 用户系统：从共享密码升级到多用户账号和权限。
2. 数据库：从 SQLite 升级到 Postgres。
3. AI 队列：把 agent 调用放到后台 job queue，避免请求超时。
4. Observability：记录模型 latency、token usage、失败率。
5. RAG：把知识库升级到 chunk + embedding retrieval。
6. 安全：更完整的 CSRF、rate limit、content moderation 和 audit log。

### Q52：如果要提高 AI agent 的可靠性，你会做什么？

A：

- 结构化 schema 更细。
- 加 schema validation 和 retry。
- 保存 prompt/model/version。
- 加人工反馈，例如“有用/不准确/需要修改”。
- 对 agent 输出做 diff 或 review。
- 对导入结构化表的数据加来源追踪。

### Q53：如果 OpenRouter 失败怎么办？

A：当前会捕获错误、标记 AI job failed，并在页面显示错误。多模态 guess API 也会区分 429、401、403 等上游错误。

生产化可以加：

- fallback model。
- retry with backoff。
- 请求超时控制。
- 用户侧任务队列状态。

### Q54：如果图片上传很多，如何优化？

A：

- 当前已经做了 WebP 压缩、尺寸限制和 8MB 限制。
- 后续可以接对象存储，例如 S3/R2。
- 增加缩略图。
- 定期清理 unlinked attachments。
- CDN 加速。

### Q55：项目有什么不足？

A：

1. 个人项目，还不是完整企业多用户权限系统。
2. SQLite 适合单机低并发，高并发要迁移 Postgres。
3. AI agent 现在同步执行，复杂任务适合放入后台队列。
4. Conflict knowledge 是本地文件注入，还不是完整向量检索 RAG。
5. 自动化测试可以继续补，比如 API route、repository、agent schema parsing。

---

## 11. 讲给面试官的版本

### Q56：30 秒版本怎么讲？

A：

> 我还有一个个人 AI 全栈项目 opencode，技术栈是 Next.js、TypeScript、SQLite 和 OpenRouter。它包含一个 AI 你画我猜游戏和一个私密日记 AI Agent 系统。我做了前端交互、API routes、SQLite migration、图片上传压缩、OpenRouter 多模态调用，以及用 JSON schema 约束输出的 timeline/wishlist/conflict 三个 agent。这个项目和 AI 全栈岗位非常贴，因为它覆盖了模型接口、后端数据、前端页面和 AI 结果落库闭环。

### Q57：2 分钟版本怎么讲？

A：

> opencode 是我做的一个个人 AI 全栈应用，产品名叫 Cocoinanut。它有两个模块：第一个是 AI 你画我猜，用户在 canvas 上画图，前端把图片转成 PNG data URL，后端 `/api/guess` 调用 OpenRouter 多模态模型，让模型用中文猜图。这里我做了 canvas 绘画、难度词库、倒计时、得分、排行榜和服务端模型接口封装。  
> 
> 第二个模块是私密 Diary。它支持 Markdown 日记、图片上传压缩、标签、搜索、日记本、草稿、媒体库和备份。数据层用 SQLite 和 better-sqlite3，我写了 migration、repository layer、AI jobs、AI artifacts、wishes、timeline、conflict reviews 等表。  
> 
> AI 部分有三个 agent：timeline agent 从未来规划日记里抽取时间线；wishlist agent 把愿望转成执行计划；conflict review agent 结合本地关系修复知识做分歧复盘。最重要的是，我没有让 AI 直接改原始数据，而是用 JSON schema 强约束输出，保存成 AI artifact，用户确认后再导入结构化表。  
> 
> 所以这个项目体现的是 AI 应用工程化能力：前端交互、后端接口、模型调用、结构化输出、数据库持久化和 human-in-the-loop 闭环。

### Q58：英文版怎么讲？

A：

> opencode is a personal AI full-stack application built with Next.js, TypeScript, SQLite and OpenRouter. It has two main experiences: an AI drawing guessing game and a private diary system with AI agents.  
> 
> In the drawing game, users draw on a canvas, the browser sends a PNG data URL to a server-side API route, and the API calls a multimodal model through OpenRouter to guess the drawing in Chinese.  
> 
> In the diary system, I implemented Markdown writing, image upload with Sharp compression, SQLite migrations, a repository layer, full-text-style search, and several AI workflows. The AI agents extract future timeline items, turn wishlist entries into action plans, and review conflict notes with local knowledge injected into the prompt.  
> 
> A key design decision is that AI outputs are constrained by JSON schemas and saved as AI artifacts. They do not overwrite the original diary entries. The user can review them and import selected items into structured tools. This gives the project a human-in-the-loop AI application workflow rather than a simple API demo.

---

## 12. 和 JD 的最终映射话术

### Q59：为什么你适合 AI 全栈实习生？

A：

> 我适合这个岗位，因为我既有 AI/ML/RAG 基础，也有真实全栈项目经验。IBM 项目证明我能做数据处理、异常检测、RAG 和模型工程化；opencode 证明我能用 Next.js、TypeScript、SQLite 和 OpenRouter 做完整 AI 应用，包括前端交互、后端 API、数据库、图片处理、AI agent 和结构化输出。我不是只会调模型，也能把 AI 能力落到产品功能里。

### Q60：如果只能讲一个项目，讲 IBM 还是 opencode？

A：看面试官侧重点：

- 如果对方问机器学习、数据处理、RAG、模型评估：讲 IBM。
- 如果对方问全栈、前后端、AI 应用、模型接口、业务系统：讲 opencode。
- 如果面试时间允许，先用 IBM 证明 AI/数据能力，再用 opencode 证明全栈落地能力。

---

## 13. 项目关键词

```text
Next.js App Router
TypeScript
React
Tailwind CSS
OpenRouter
Multimodal AI
Canvas toDataURL
JSON Schema structured output
AI Agent
AI Job
AI Artifact
Human-in-the-loop
SQLite
better-sqlite3
Migration
Repository Layer
WAL
busy_timeout
Markdown Editor
react-markdown
rehype-sanitize
Sharp image compression
Server Actions
API Routes
PM2
Nginx
```

---

## 14. 参考文件索引

- 项目 README：`README.md`
- 项目结构：`docs/PROJECT_STRUCTURE.md`
- Diary 手册：`docs/DIARY_SOFTWARE_MANUAL.md`
- Draw 手册：`docs/DRAW_SOFTWARE_MANUAL.md`
- Draw 页面：`src/app/draw/page.tsx`
- Canvas 组件：`src/features/draw/components/DrawingCanvas.tsx`
- 多模态猜图 API：`src/app/api/guess/route.ts`
- 排行榜 API：`src/app/api/leaderboard/route.ts`
- Leaderboard 存储：`src/features/draw/leaderboard.ts`
- Diary AI agents：`src/features/diary/ai/agents.ts`
- OpenRouter 封装：`src/features/diary/ai/openrouter.ts`
- JSON schemas：`src/features/diary/ai/schemas.ts`
- AI server actions：`src/features/diary/ai/actions.ts`
- 结构化导入 actions：`src/features/diary/structured-actions.ts`
- Repository layer：`src/features/diary/repository.ts`
- SQLite migrations：`src/lib/db.ts`
- Diary auth：`src/lib/diary-auth.ts`
- 图片上传 API：`src/app/api/diary/uploads/route.ts`
- 本地知识文档：`content/relationship-knowledge/conflict-repair.md`
