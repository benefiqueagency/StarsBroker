# Quberan

Торгова платформа Quberan: лендинг, FAQ, бонуси, особистий кабінет і API.

- `src/` — фронтенд: React 18, React Router 5, Vite 6, Ant Design 4, SCSS, react-intl (EN основна, RU).
- `server/` — API: Node.js (Fastify) і PostgreSQL. Опис і ендпоінти в [server/README.md](server/README.md).

## Запуск локально

Потрібні Node.js 20+ (рекомендовано 22) і PostgreSQL.

```bash
# API
cd server && npm install && npm run dev     # http://127.0.0.1:4000

# фронтенд, в іншому терміналі
npm install
npm run dev      # http://localhost:3000, /api проксується на порт 4000
npm run build    # збирання в папку build/
npm run lint
```

## Сторінки

`/` головна, `/login`, `/register`, `/forgot-password`, `/reset-password`, `/verify-email`,
`/personal` кабінет (лише після входу), `/faq`, `/bonuses`, `/legal/terms`, `/legal/privacy`,
`/legal/risk`, `/legal/affiliate`.
