# Project Structure

This project keeps framework routes, feature modules, shared services, scripts,
content, and documentation in separate top-level areas.

```text
.
├── docs/
│   ├── assets/screenshots/       # README demo images and placeholders
│   ├── DIARY_SOFTWARE_MANUAL.md  # Diary implementation and operation manual
│   └── DRAW_SOFTWARE_MANUAL.md   # Drawing game implementation manual
├── content/
│   └── relationship-knowledge/   # Local knowledge used by diary AI agents
├── scripts/
│   └── backup-diary.mjs          # SQLite and upload backup script
├── src/
│   ├── app/                      # Next.js App Router routes and API handlers
│   ├── components/               # Shared UI components used outside one feature
│   ├── features/diary/           # Diary domain actions, repository, AI, UI
│   ├── features/draw/            # Drawing canvas, word bank, leaderboard
│   ├── lib/                      # Shared infrastructure and services
│   └── types/                    # Project-local type declarations
├── data/                         # Runtime SQLite files, ignored by Git
├── public/uploads/               # Runtime uploaded media, ignored by Git
└── backups/                      # Local backup output, ignored by Git
```

## Boundaries

- `src/app` owns routing, layouts, pages, and API endpoints.
- `src/features/diary` owns diary domain behavior and should not be imported by
  the drawing game except through explicit shared utilities.
- `src/features/draw` owns the drawing game canvas, word bank, and leaderboard
  storage.
- `src/lib` contains infrastructure that can be reused by multiple features.
- Runtime data stays outside Git so the repository can be published safely.

## Documentation

The two software manuals were moved into `docs/` so the repository root stays
small while detailed implementation notes remain versioned.
