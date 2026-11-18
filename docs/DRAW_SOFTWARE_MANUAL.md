# AI 你画我猜软件手册

## 1. 文档目的

本手册说明 `opencode` 项目的架构、实现方式、运行行为、部署模型以及维护指南。

该项目是一个基于 Next.js 构建的轻量级网页游戏。玩家在浏览器画布上作画，AI 模型会用本局选择的语言猜出画的内容。

本文档面向以下读者：

- 继续开发功能的开发者
- 负责部署或恢复服务的运维人员
- 需要技术概览的评审人员
- 排查生产问题的维护者

## 2. 系统概览

### 2.1 产品摘要

该应用是一个在线“你画我猜”风格的游戏，核心流程如下：

1. 玩家选择难度。
2. 系统展示三个候选词。
3. 玩家选择其中一个词并在画布上绘制。
4. 前端将画布捕获为 PNG data URL。
5. 前端把图片发送到服务端 API 路由。
6. API 路由将图片和本局对应的提示词转发给 OpenRouter。
7. OpenRouter 调用配置的多模态模型并返回相应语言的猜测。
8. 前端将猜测与目标词进行比较，并更新分数和回合状态。

### 2.2 当前技术栈

- 框架：Next.js 16.1.6
- UI 库：React 19.2.3
- 语言：TypeScript
- 样式：Tailwind CSS
- 运行时：Node.js
- AI 服务提供方：OpenRouter API
- 生产进程管理器：PM2
- 反向代理 / TLS 终止：Nginx
- 生产环境使用的托管模型：Amazon EC2

## 3. 功能范围

点击顶部的 `English` / `中文` 可以切换界面语言。偏好在当前浏览器中保存，随新的游戏选择对应的题库和 AI 猜测语言。中途切换仅更新界面，不更改正在进行的游戏的题库或猜测语言。排行榜仍按难度共用。

当前实现包含：

- 难度选择：`easy`、`medium`、`hard`
- 从本地词库随机选词
- 自由手绘画布
- 颜色、画笔大小、橡皮擦、撤销和清空操作
- 五回合游戏循环
- 每回合倒计时
- 回合内重复 AI 猜测
- 带时间奖励的分数计算
- 服务端 OpenRouter 集成
- 基于 Nginx + PM2 的基础部署

当前实现不包含：

- 用户账号
- 数据库持久化
- 多人游戏
- 管理后台
- 分析统计
- 服务端会话存储
- 自动化测试

## 4. 高层架构

### 4.1 逻辑架构

```mermaid
flowchart LR
    U[Browser User] --> F[Next.js Frontend]
    F --> A["/api/guess API Route"]
    A --> G[OpenRouter Chat Completions API]
    G --> A
    A --> F
    F --> U
```

### 4.2 部署架构

```mermaid
flowchart LR
    Internet --> N[Nginx on EC2]
    N --> P[PM2 Process]
    P --> X[Next.js App on 127.0.0.1:3000]
    X --> G[OpenRouter API]
```

### 4.3 架构特征

- 前端和后端打包在同一个 Next.js 代码库中。
- 应用使用 App Router 结构。
- 业务状态主要保存在客户端 React state 中。
- AI 集成只发生在服务端，因此 API key 不会暴露到浏览器。
- 由于游戏是本地会话内的临时状态，因此不需要数据库。
- Nginx 负责处理入站 HTTP/HTTPS 流量，并将请求代理到 Node 进程。

## 5. 仓库结构

```text
opencode/
├── src/
│   ├── app/
│   │   ├── api/guess/route.ts
│   │   ├── favicon.ico
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/
│   │   └── DrawingCanvas.tsx
│   └── lib/
│       └── words.ts
├── public/
├── package.json
├── tailwind.config.ts
├── next.config.ts
└── README.md
```

## 6. 分模块设计

### 6.1 `src/app/page.tsx`

这是主游戏界面，也是主要的客户端编排层。

职责：

- 持有整体游戏状态
- 控制阶段切换
- 启动和清理计时器
- 将画布图片数据发送到后端
- 验证 AI 猜测是否匹配所选词语
- 计算分数并推进回合
- 渲染菜单、选词、绘画和结果界面

核心状态变量：

- `phase`：当前游戏阶段
- `difficulty`：所选难度
- `targetWord`：当前秘密词
- `wordChoices`：每回合开始前展示的三个候选词
- `score`：累计游戏分数
- `round`：当前回合数
- `timeLeft`：每回合倒计时
- `isGuessing`：AI 请求期间的加载状态
- `guessResult`：最近一次 AI 猜测及其正确性
- `guessHistory`：当前回合中的历史猜测
- `lastScore`：上一局已完成游戏的分数

阶段模型：

- `menu`
- `picking`
- `drawing`
- `result`

重要行为：

- 进入 `drawing` 阶段时启动 60 秒计时器
- 时间归零时自动结束当前回合
- 将 `canvas.toDataURL("image/png")` 发送给服务端
- 判断猜测正确时使用归一化后的字符串包含关系，而不只依赖完全相等

### 6.2 `src/components/DrawingCanvas.tsx`

该组件实现绘画区域和绘画工具。

职责：

- 捕获鼠标和触摸输入
- 将指针位置转换为画布坐标
- 存储笔画历史
- 直接在画布上绘制增量线条
- 撤销后根据笔画历史重新绘制
- 支持画笔和橡皮擦行为
- 在画布内容变化时通知父组件

内部模型：

- `Point`：`{ x, y }`
- `Stroke`：一组点 + 颜色 + 线宽 + 橡皮擦标记

关键设计决策：

- 实际位图保存在 `<canvas>` 中。
- 撤销模型基于笔画，而不是基于像素差异。
- 重绘时以笔画列表作为事实来源。
- 使用白色填充作为画布背景和橡皮擦目标。

### 6.3 `src/app/api/guess/route.ts`

这是浏览器与 OpenRouter 之间的后端集成层。

职责：

- 接收包含 `image` 的 JSON payload
- 校验图片数据是否存在
- 从服务端环境读取 `OPENROUTER_API_KEY`
- 构造 OpenRouter Chat Completions 请求
- 将画布 data URL 作为多模态 `image_url` 内容发送
- 处理上游错误场景
- 向前端返回简化后的 JSON 响应

重要说明：

- 该端点必须保持服务端运行，因为它使用 secret API key。
- 提示词要求模型使用本局语言（简体中文或英语）猜测。
- 当前图片以 PNG data URL 形式发送。
- 当前默认目标模型为 `google/gemini-2.5-flash`，可通过 `OPENROUTER_MODEL` 覆盖。

### 6.4 `src/lib/words.ts`

该模块包含本地词库和随机选择辅助函数。

职责：

- 按难度定义词池
- 提供单词随机选择
- 为每回合提供不重复的多词选择

由于所有词语都是硬编码的，修改游戏内容不需要任何外部服务或数据库迁移。

### 6.5 `src/app/layout.tsx`

职责：

- 定义页面 metadata
- 加载 Geist 字体
- 使用全局 HTML/body 结构包裹所有页面

### 6.6 `src/app/globals.css`

职责：

- 导入 Tailwind layers
- 定义基础 CSS 变量
- 配置点击高亮抑制，以改善移动端绘画体验

## 7. 运行流程

### 7.1 游戏流程

1. 用户打开首页。
2. 用户选择难度。
3. 系统从所选难度词池中生成三个词。
4. 用户选择一个词。
5. 系统进入绘画阶段并启动 60 秒倒计时。
6. 用户在画布上作画。
7. 用户点击“让 AI 猜一猜”。
8. 前端将 PNG 数据发送到 `/api/guess`。
9. 后端将提示词和图片发送给 OpenRouter。
10. OpenRouter 返回一个使用本局语言的猜测。
11. 前端将猜测与目标词比较。
12. 如果猜对，则更新分数并结束回合。
13. 如果猜错，用户可以继续绘画并再次请求猜测。
14. 五回合结束后，游戏返回菜单，并在内存中保存上一局分数。

### 7.2 AI 猜测请求流程

```mermaid
sequenceDiagram
    participant U as User
    participant B as Browser
    participant N as Next.js API
    participant G as OpenRouter API

    U->>B: Draw and submit
    B->>B: canvas.toDataURL("image/png")
    B->>N: POST /api/guess { image }
    N->>N: Validate input and API key
    N->>G: chat completions request
    G-->>N: Chinese guess
    N-->>B: { guess }
    B->>B: Compare guess with targetWord
    B-->>U: Show result / continue drawing
```

## 8. 状态和数据模型

### 8.1 前端状态

所有游戏状态都保存在 `page.tsx` 内部的 React 组件 state 中。

影响：

- 刷新页面会重置当前游戏。
- 不支持跨设备继续游戏。
- 不需要后端持久化。
- 游戏逻辑调试相对简单。

### 8.2 持久化数据

项目当前没有应用数据库。

持久化产物仅限于：

- 源代码
- 部署配置
- PM2 保存的进程状态
- 主机上的环境变量
- 如果启用 HTTPS，则包括由 Certbot/Nginx 管理的 TLS 证书

## 9. 外部依赖

### 9.1 NPM 依赖

主要运行时依赖：

- `next`
- `react`
- `react-dom`

主要开发依赖：

- `typescript`
- `eslint`
- `eslint-config-next`
- `tailwindcss`
- `postcss`

### 9.2 外部服务依赖

应用依赖 OpenRouter 调用多模态模型生成猜测。

运维影响：

- 如果 OpenRouter 或所选模型不可用，AI 猜测会失败。
- 如果 API key 缺失或无效，该端点会返回服务器错误。
- OpenRouter 或上游模型的高延迟会直接影响用户感知到的响应时间。
- 速率限制可能降低游戏体验。

## 10. 配置和环境变量

### 10.1 必需环境变量

- `OPENROUTER_API_KEY`

生产环境中，Next.js 服务端进程必须能读取该变量。

示例：

```bash
OPENROUTER_API_KEY=your_actual_key_here
```

可选环境变量：

- `OPENROUTER_MODEL`：覆盖默认模型，默认值为 `google/gemini-2.5-flash`
- `OPENROUTER_SITE_URL`：发送给 OpenRouter 的可选站点来源，用于 OpenRouter 排行和统计展示

### 10.2 本地开发环境

推荐文件：

```text
.env.local
```

如果 `.env.local` 包含密钥，则不应提交该文件。

## 11. 构建、运行和部署

### 11.1 本地开发

安装依赖：

```bash
npm install
```

运行开发服务器：

```bash
npm run dev
```

默认本地 URL：

```text
http://localhost:3000
```

### 11.2 生产构建

```bash
npm ci
npm run build
npm run start
```

### 11.3 当前 EC2 部署模型

该项目当前使用的生产部署方式为：

- Amazon EC2 上的 Ubuntu
- Nginx 用作反向代理
- PM2 用于 Node 进程管理
- Next.js 监听 `127.0.0.1:3000`

典型进程启动方式：

```bash
cd /var/www/opencode
npm ci
npm run build
pm2 restart npm --name opencode -- start -- -p 3000 -H 127.0.0.1
pm2 save
```

典型 Nginx 反向代理目标：

```text
http://127.0.0.1:3000
```

### 11.4 为什么使用 Nginx

Nginx 提供：

- HTTP 和 HTTPS 入口
- 到本地 Node 进程的反向代理
- TLS 证书集成
- 公共流量与应用进程之间的隔离

### 11.5 为什么使用 PM2

PM2 提供：

- 后台进程管理
- 重启和日志查看
- 应用进程崩溃后的恢复能力
- 正确配置后支持开机自动恢复

## 12. 运维手册

### 12.1 常用运行命令

检查 PM2 进程：

```bash
pm2 list
pm2 status
```

查看应用日志：

```bash
pm2 logs opencode
pm2 logs opencode --lines 100
```

检查应用是否正在监听：

```bash
ss -lntp | grep 3000
```

直接测试应用：

```bash
curl http://127.0.0.1:3000
```

检查 Nginx：

```bash
sudo systemctl status nginx
sudo nginx -t
```

通过本机 Nginx 测试：

```bash
curl http://127.0.0.1
curl -I http://127.0.0.1
```

### 12.2 重启后的恢复

如果实例重启后站点返回 `502 Bad Gateway`，最可能的原因是：

- Nginx 正在运行
- Next.js 进程没有运行在端口 `3000`

恢复步骤：

```bash
sudo su - ubuntu
cd /var/www/opencode
npm run build
pm2 start npm --name opencode -- start -- -p 3000 -H 127.0.0.1
pm2 save
curl http://127.0.0.1:3000
```

正确启用开机恢复：

```bash
pm2 startup
pm2 save
```

当 `pm2 startup` 输出一条 `sudo` 命令时，需要执行那条完整命令一次。

### 12.3 Certbot 之后 HTTPS 访问变慢

启用 HTTPS 后访问变慢是一个常见运维问题。

典型根因：

- EC2 安全组未放行端口 `443`
- 存在错误的 IPv6 `AAAA` 记录
- Nginx 正在重定向到 HTTPS，但 `443` 没有正确监听

有用的检查命令：

```bash
sudo ss -lntp | grep ':443'
curl -I http://your-domain
curl -I https://your-domain
dig A your-domain
dig AAAA your-domain
```

## 13. 错误处理策略

### 13.1 前端

前端会处理多个用户可见的失败场景：

- 请求失败
- 网络错误
- AI 猜测错误
- 回合超时

UI 响应刻意保持轻量，并采用对话式表达。

### 13.2 后端

API 路由会处理：

- 缺少图片 payload：`400`
- 缺少 OpenRouter API key：`500`
- 上游 OpenRouter 权限或速率限制错误
- 非预期内部异常：`500`

后端还会将部分 OpenRouter 状态映射为更友好的本地化错误信息。

## 14. 安全考虑

### 14.1 积极方面

- OpenRouter API key 不会暴露给浏览器。
- 图片会先发送到后端，再由服务端转发。
- 使用 Nginx 部署可支持 HTTPS 终止。

### 14.2 当前缺口

- 没有身份验证或速率限制。
- `/api/guess` 没有滥用防护。
- 没有请求大小校验。
- 没有机器人防护。
- 没有审计或分析日志。

## 15. 性能特征

### 15.1 优势

- 没有数据库往返。
- 前端轻量。
- 代码库小，依赖少。
- 服务端直接调用外部 API。

### 15.2 可能瓶颈

- OpenRouter 或所选模型响应延迟。
- 重复上传较大的 base64 画布图片。
- 小型 EC2 实例上的单进程部署。
- 对重复猜测缺少缓存。

## 16. 可维护性评估

### 16.1 优点

- 代码库小，容易理解。
- UI、画布逻辑和 AI API 路由之间职责清晰。
- 相比多服务系统，运维复杂度较低。

### 16.2 弱点

- 大部分业务逻辑集中在一个较大的页面组件中。
- 没有正式测试套件。
- 没有可观测性或指标。
- API 请求/响应没有类型化 schema 校验。

## 17. 建议的后续改进

### 17.1 产品改进

- 增加提示或渐进式线索机制。
- 增加排行榜或持久化分数。
- 根据猜测历史调整难度。
- 增加回合回放或图片快照历史。

### 17.2 技术改进

- 将游戏逻辑抽取到自定义 hooks 或状态机中。
- 使用 Zod 或同类工具增加 schema 校验。
- 增加 API 速率限制。
- 将词库迁移到可配置内容文件或 CMS。
- 增加结构化日志。
- 增加单元测试和集成测试。
- 上传前优化画布图片大小。

### 17.3 部署改进

- 确认 PM2 开机恢复已经完整配置。
- 创建部署脚本，使发布流程可重复。
- 增加健康检查。
- 增加 CI/CD pipeline。
- 监控证书续期和 Nginx reload 行为。

## 18. 文件参考摘要

对未来维护者最重要的文件：

- `src/app/page.tsx`：核心游戏编排
- `src/components/DrawingCanvas.tsx`：绘画行为
- `src/app/api/guess/route.ts`：AI 后端集成
- `src/lib/words.ts`：游戏内容和随机化
- `package.json`：构建和运行命令
- `tailwind.config.ts`：样式扫描路径

## 19. 结论

`opencode` 是一个紧凑的全栈 Next.js 游戏，将浏览器绘画体验与服务端 AI 推理结合在一起。它的架构刻意保持简单：一个前端、一个后端路由、一个外部 AI 依赖和一个 EC2 部署目标。这种简单性让项目容易理解和运维，同时也为未来演进为更可扩展、功能更丰富的产品保留了空间。
