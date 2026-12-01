# Stars Broker (frontend)

React-фронтенд сайту Stars Broker: лендинг, FAQ, бонуси та особистий кабінет.
Бекенд (GraphQL) в цей репозиторій не входить.

## Стек

- React 18, React Router 5
- Vite 6 (збирання і dev-сервер)
- Ant Design 4 (тема через Less), SCSS-модулі (Dart Sass)
- Apollo Client 3 (GraphQL), react-intl 6 (RU/EN)

## Запуск

Потрібна Node.js 20 або новіша (рекомендовано 22, див. `.nvmrc`).

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # збирання в папку build/
npm run preview  # перегляд зібраної версії
npm run lint     # ESLint
```

## Налаштування

Адреси API і ключ reCAPTCHA задаються змінними середовища.
Скопіюйте `.env.example` у `.env` і змініть значення.
Без `.env` використовуються старі адреси з 2020 року.
