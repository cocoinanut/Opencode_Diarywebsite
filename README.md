* [ ] 

# Cocoinanut

Cocoinanut is a personal Next.js application with two connected experiences:
an AI-powered drawing guessing game at `/draw`, and a private relationship diary
at `/diary` for writing, searching, organizing, and reflecting on shared life.

The diary is built for real daily use: Markdown writing, image uploads, SQLite
storage, notebook organization, full-text search, AI-assisted summaries, wish
planning, timeline extraction, conflict review, and local backups.

## Demo

| Drawing game | Diary home |
| ------------ | ---------- |
|              |            |

| Markdown editor | Diary AI agents |
| --------------- | --------------- |
|                 |                 |

## Features

### AI drawing game

- Username-based play session.
- Difficulty-based random prompts.
- Canvas drawing with brush tools, color choices, undo, and clear.
- OpenRouter-backed image guessing API.
- Local leaderboard storage.

### Relationship diary

- Password-protected `/diary` area.
- Harvey/Coco writing identity selector.
- Multiple notebooks for wishes, disagreements, daily notes, ideas, and plans.
- Markdown editor with preview, tables, task lists, math, raw HTML sanitization,
  and image insertion.
- Image upload API with Sharp compression.
- Full-text search across titles, body, tags, authors, and notebooks.
- Drafts, archived notebooks, media library, and manual backup script.

### AI and agent-style workflows

- Timeline agent: extracts future plans from diary entries.
- Wishlist agent: turns wish entries into concrete implementation plans.
- Conflict review agent: uses a local relationship repair knowledge note to
  produce calmer reviews and next-step suggestions.
- Structured imports: AI artifacts can be imported into wishes, timeline items,
  and conflict reviews without overwriting original diary entries.

## Tech Stack

- Framework: Next.js App Router
- Language: TypeScript
- UI: React, Tailwind CSS, lucide-react
- Database: SQLite through `better-sqlite3`
- Markdown: `react-markdown`, `remark-gfm`, `remark-math`, `rehype-katex`,
  `rehype-raw`, `rehype-sanitize`
- Images: Sharp for diary upload compression
- AI provider: OpenRouter-compatible chat completions
- Runtime deployment target: Node.js with PM2 and Nginx reverse proxy

## Architecture

```text
src/
├── app/                    # Next.js routes, layouts, pages, and API handlers
│   ├── api/                # Drawing, leaderboard, and diary upload APIs
│   ├── draw/               # AI drawing game UI
│   └── diary/              # Diary pages and protected layouts
├── components/             # Shared UI components
├── features/
│   ├── diary/              # Diary domain actions, repository, AI, components
│   └── draw/               # Drawing game canvas, words, leaderboard storage
├── lib/                    # SQLite, auth, leaderboard, and shared utilities
└── types/                  # Project-local type declarations
```

More detail is available in [docs/PROJECT_STRUCTURE.md](docs/PROJECT_STRUCTURE.md).

## Local Setup

Requirements:

- Node.js 20+
- npm
- A writable local filesystem for SQLite and uploads
- Optional OpenRouter API key for AI features

Create an environment file:

```bash
cp .env.example .env.local
```

Fill in at least:

```bash
OPENROUTER_API_KEY=your_openrouter_key_here
DIARY_PASSWORD=your_private_diary_password
```

Install dependencies and start the dev server:

```bash
npm install
npm run dev
```

Open:

- Drawing game: [http://localhost:3000/draw](http://localhost:3000/draw)
- Diary: [http://localhost:3000/diary](http://localhost:3000/diary)

## Scripts

```bash
npm run dev           # Start the development server
npm run build         # Build production output
npm run start         # Start the production server
npm run lint          # Run ESLint
npm run backup:diary  # Archive SQLite data and uploaded diary images
```

## Data and Privacy

Runtime personal data is intentionally excluded from Git:

- `data/` contains SQLite database files.
- `public/uploads/` contains uploaded diary images.
- `backups/` contains generated backup archives.
- `.env.local` contains secrets and passwords.

Before publishing screenshots, review them for private diary content, API keys,
personal names, and uploaded images.

## Deployment Notes

The project can run behind Nginx with PM2:

```bash
npm ci
npm run build
pm2 start npm --name opencode -- start
pm2 save
```

For SQLite on a VPS, make sure the PM2 user owns the runtime directories:

```bash
sudo chown -R ubuntu:ubuntu data public/uploads backups
```

Avoid `chmod 777`; correct ownership is safer than world-writable database
permissions.

## Documentation

- [Diary software manual](docs/DIARY_SOFTWARE_MANUAL.md)
- [Drawing game software manual](docs/DRAW_SOFTWARE_MANUAL.md)
- [Project structure](docs/PROJECT_STRUCTURE.md)

数据挖掘岗位
您好，我是陈昊翔，27届本科在读，就读于诺丁汉大学计算机科学与人工智能专业，GPA 85/100，专业前 1%。想应聘贵司数据挖掘实习岗位。我熟悉 Python、SQL、Pandas、Scikit-learn、XGBoost/CatBoost，曾在 IBM 数据科学实习中处理约 269 万行真实驾驶数据，完成数据清洗、特征工程、异常检测和 Dashboard/RAG 查询能力建设。我可以尽快到岗，实习至少三个月。已上传简历，期待有机会进一步沟通。

机器学习工程师岗位
您好，我是陈昊翔，27届本科在读，就读于诺丁汉大学计算机科学与人工智能专业，GPA 85/100，专业前 1%。想应聘机器学习工程师实习岗位。我熟悉 Python、PyTorch、Scikit-learn、XGBoost、CatBoost，具备特征工程、模型训练、调参评估和实验对比经验。曾完成医疗预测建模、多模态驾驶员监测和 IBM 车辆异常检测项目，也有强化学习、NER 相关论文经历。我可以尽快到岗，实习至少三个月。已上传简历，期待您的回复。

算法岗位
您好，我是陈昊翔，27届本科在读，就读于诺丁汉大学计算机科学与人工智能专业，GPA 85/100，专业前 1%。想应聘算法实习岗位。我有强化学习、NLP、机器学习分类和多模态感知项目经验，涉及 DDQN/DDPG、BERT-CRF、SVM、XGBoost/CatBoost、传感器融合和模型评估；目前有 PMLR/IEEE 一作和 ACM 二作论文经历。我可以尽快到岗，实习至少三个月。简历已上传，希望有机会参与面试沟通。

AI Agent / Agent 开发岗位
您好，我是陈昊翔，27届本科在读，就读于诺丁汉大学计算机科学与人工智能专业，GPA 85/100，专业前 1%。想应聘 AI Agent / LLM 应用开发实习岗位。我熟悉 Python、Flask REST API、Docker、RAG、Ollama/OpenRouter 等 AI 应用开发流程，曾在 IBM 实习中参与车辆诊断 Dashboard、Alert、Chatbot 和 RAG 查询系统建设，也有 NLP/知识图谱与强化学习科研经历。我可以尽快到岗，实习至少三个月。已上传简历，期待进一步交流。
