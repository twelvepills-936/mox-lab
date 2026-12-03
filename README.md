# MOX × AI-First Lab

Интерактивное веб-приложение для тестового задания **«Почему с тобой стоит работать»** (AI-first Developer в **MOX Studio**).

## Стек

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, Motion, Lucide Icons
- **Backend:** Go 1.26 (`go-chi/chi/v5`, `jackc/pgx/v5`, встроенный `embed.FS` для статики)
- **Database:** PostgreSQL (автоматическая идемпотентная миграция при старте)
- **Deploy:** Multi-stage `Dockerfile` (Neon PostgreSQL + Koyeb / Render)

## Локальный запуск

### 1. Сборка фронтенда
```bash
cd frontend
npm install
npm run build
```

### 2. Запуск Go-сервера (с встроенным фронтендом)
Скопируйте `frontend/dist/*` в `backend/static/` и запустите сервер:
```bash
cd backend
# Опционально: укажите строку подключения к PostgreSQL
# set DATABASE_URL=postgres://user:pass@host:5432/dbname?sslmode=require
go run .
```
Приложение откроется на `http://localhost:8080`. Если `DATABASE_URL` не задан, сервер запускается с временным in-memory хранилищем для локального предпросмотра.

## Деплой (Neon + Koyeb / Render)

1. Создайте бесплатную базу PostgreSQL в **Neon** (`neon.tech`) и скопируйте `DATABASE_URL`.
2. Залейте репозиторий на GitHub (секреты и `.env` исключены через `.gitignore`).
3. Создайте Web Service на **Koyeb** или **Render** с типом сборки **Docker** (используется корневой `Dockerfile`).
4. Добавьте переменную окружения `DATABASE_URL` в настройках сервиса и дождитесь деплоя — вы получите готовую публичную HTTPS-ссылку.
