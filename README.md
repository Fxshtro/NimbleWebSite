# 🇺🇸 Nimble — English

[![Django 5](https://img.shields.io/badge/Django-5.0-092E20.svg)](https://www.djangoproject.com/)
[![Next.js 16](https://img.shields.io/badge/Next.js-16-black.svg)](https://nextjs.org/)
[![Python 3.11+](https://img.shields.io/badge/python-3.11+-blue.svg)](https://www.python.org/)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED.svg)](https://docs.docker.com/compose/)

**No-code landing and site builder** with a GrapesJS editor, Django REST API, JWT auth, projects, custom blocks, and optional deploy to VPS.

Nimble is a monorepo: **Next.js (App Router)** frontend and **Django + DRF** backend. Data is stored in **MySQL** in Docker or optionally **SQLite** for local backend-only development.

---

## ✨ Features

- **🎨 Editor** — GrapesJS, built-in blocks, custom blocks from the API, autosave as JSON/HTML/CSS
- **👤 Auth** — registration, login, JWT (access/refresh), profile and subscription endpoints
- **📁 Projects** — CRUD, duplicate, export (HTML/JSON)
- **🧩 Custom blocks** — DB-driven blocks for superusers (admin UI)
- **🚀 Deploy** — publish to VPS over SSH (backend feature)
- **🐳 Docker** — one command to run MySQL, Gunicorn, and production Next.js with API proxy

---

## 🚀 Quick Start

### Prerequisites

- **Docker:** Docker Desktop (or Engine) + Compose v2  
- **Local (without Docker):** Python **3.11+**, Node **20+**, `pnpm` or `npm`

> [!NOTE]
> For backend-only local runs you can use **SQLite** (see **Configuration**). For **MySQL** locally, use XAMPP or a standalone server and match variables in `backend/.env`.

### Run with Docker (recommended)

From the repository root:

```bash
docker compose up -d --build
```

| Service   | URL / port |
|-----------|------------|
| **Frontend** | http://localhost:3000 |
| **API (direct)** | http://localhost:8000/api/ |
| **MySQL** | `localhost:3306` (user/db/password from `docker-compose.yml`) |

On first **backend** start, `docker-entrypoint.sh` waits for MySQL, runs **migrations**, **collectstatic**, and creates superuser **`admin` / `admin`** if missing.

Stop stack:

```bash
docker compose down
```

Reset containers **and** database volume (destructive):

```bash
docker compose down -v
```

### Local development (terminals)

**Backend** (`backend/`):

```bash
cd backend
python -m venv .venv
# Windows: .\.venv\Scripts\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
cp env.example .env
# For SQLite: set USE_SQLITE=True in .env (and/or omit DB_HOST)
python manage.py migrate
python manage.py runserver
```

**Frontend** (`frontend/`):

```bash
cd frontend
pnpm install   # or: npm install
pnpm dev       # or: npm run dev
```

Open http://localhost:3000. The app proxies `/api/*` to `http://127.0.0.1:8000` via `next.config.ts` (see **Configuration**).

---

## 📖 Usage

### API base URL

- **Docker / browser:** requests go to **`/api`** on the same origin as the site (Next rewrites to the backend container).
- **Explicit override:** set `NEXT_PUBLIC_API_URL` (e.g. `http://127.0.0.1:8000/api`) for a direct backend URL.

Relative to **`/api`**, main routes include (no trailing slash):

| Area | Methods | Path |
|------|---------|------|
| Register | POST | `/auth/register` |
| Login (JWT) | POST | `/auth/login` |
| Refresh | POST | `/auth/token/refresh` |
| Profile | GET | `/auth/profile` |
| Projects | CRUD | `/projects`, `/projects/{id}` |
| Blocks | CRUD | `/blocks`, `/blocks/{id}` |
| Deploy | POST | `/deploy` |

Admin: http://localhost:8000/admin/ — in Docker, default **`admin` / `admin`** after first bootstrap.

---

## 🏗️ Architecture

```
┌─────────────┐     /api (rewrite)      ┌─────────────┐
│   Next.js   │ ──────────────────────► │   Django    │
│  :3000      │                         │  Gunicorn   │
└─────────────┘                         │  :8000      │
                                        └──────┬──────┘
                                               │
                                        ┌──────▼──────┐
                                        │   MySQL     │
                                        │   :3306     │
                                        └─────────────┘
```

| Layer | Stack |
|-------|--------|
| Frontend | Next.js 16, React 19, Tailwind CSS, GrapesJS |
| Backend | Django 5, DRF, SimpleJWT, PyMySQL, Gunicorn |
| Data | MySQL 8 (Docker) or SQLite (optional local) |

```
Nimble/
├── backend/          # Django, Dockerfile, docker-entrypoint.sh
├── frontend/         # Next.js, Dockerfile
└── docker-compose.yml
```

---

## ⚙️ Configuration

### Backend (`backend/.env` from `env.example`)

| Variable | Purpose |
|----------|---------|
| `SECRET_KEY`, `DEBUG` | Django core |
| `USE_SQLITE=True` | Use SQLite instead of MySQL |
| `DB_*` | MySQL connection when not using SQLite |

### Docker Compose

- **`BACKEND_INTERNAL_URL`** — used at **build** (Next) and **runtime** for rewrites from the frontend container to `http://backend:8000`.
- **`CORS_ALLOWED_ORIGINS`** — optional extra origins (comma-separated); defaults include `localhost:3000` and `127.0.0.1:3000`.

### Frontend

- **`NEXT_PUBLIC_API_URL`** — if set, client uses this base instead of same-origin `/api`.

---

## 🛠️ Troubleshooting

| Problem | What to try |
|---------|-------------|
| **Docker build:** `parent snapshot ... does not exist` | Restart Docker Desktop, then `docker builder prune -f`, rebuild. |
| **Backend container restarts on Windows** | `docker-entrypoint.sh` must be **LF** line endings; the image strips CR with `sed`. Repo uses `.gitattributes` for `*.sh`. |
| **Auth works locally but not in Docker** | Rebuild **both** images after URL changes; ensure `docker compose ps` shows **backend** healthy. |
| **`mysqlclient` fails on Windows** | The project uses **PyMySQL**; no local MySQL C connector required. |

---

## 🤝 Contributing

1. Fork the repository and create a branch from `main`.
2. Run tests / manual checks for backend and frontend.
3. Keep commits focused; message style: `type(scope): краткое описание` (Russian or English consistently).
4. Open a PR with a short description of behavior changes.
5. Update docs or env examples if you change setup.

---

## 🙏 Team

| Area | Name | GitHub |
|------|------|--------|
| Frontend | Daniil | [@Fxshtro](https://github.com/Fxshtro) |
| Frontend | Pavel | [@pavelsurron](https://github.com/pavelsurron) |
| Backend | Arseniy | [@two_ghoul](https://github.com/two_ghoul) |
| Backend | Grigoriy | [@fofkejsje](https://github.com/fofkejsje) |

---

## 📄 License

License file not specified in this repository — add a `LICENSE` if you distribute the project.

---

## 📬 Contact

Repository: [github.com/Fxshtro/NimbleWebSite](https://github.com/Fxshtro/NimbleWebSite).  
Report bugs and ideas via **Issues** or **Discussions** there.

---

<div align="center">

**Built with ❤️ for developers**

[⬆ Back to Top](#-us-nimble--english)

</div>

---

# 🇷🇺 Nimble — Русский

[![Django 5](https://img.shields.io/badge/Django-5.0-092E20.svg)](https://www.djangoproject.com/)
[![Next.js 16](https://img.shields.io/badge/Next.js-16-black.svg)](https://nextjs.org/)
[![Python 3.11+](https://img.shields.io/badge/python-3.11+-blue.svg)](https://www.python.org/)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED.svg)](https://docs.docker.com/compose/)

**Конструктор лендингов и сайтов без кода** с редактором GrapesJS, Django REST API, JWT, проектами, кастомными блоками и опциональным деплоем на VPS.

Монорепозиторий: фронтенд на **Next.js (App Router)** и бэкенд на **Django + DRF**. В Docker данные в **MySQL**; для локальной разработки только бэкенда можно использовать **SQLite**.

---

## ✨ Возможности

- **🎨 Редактор** — GrapesJS, встроенные блоки, кастомные блоки из API, автосохранение JSON/HTML/CSS
- **👤 Аутентификация** — регистрация, вход, JWT (access/refresh), профиль и подписка
- **📁 Проекты** — CRUD, дублирование, экспорт (HTML/JSON)
- **🧩 Кастомные блоки** — блоки из БД для суперпользователей (админка)
- **🚀 Деплой** — публикация на VPS по SSH (функция бэкенда)
- **🐳 Docker** — один сценарий Compose: MySQL, Gunicorn и production Next.js с прокси API

---

## 🚀 Быстрый старт

### Требования

- **Docker:** Docker Desktop (или Engine) и Compose v2  
- **Локально без Docker:** Python **3.11+**, Node **20+**, `pnpm` или `npm`

> [!NOTE]
> Для локального бэкенда без Docker можно включить **SQLite** (см. **Настройка**). Для **MySQL** — XAMPP или отдельный сервер и переменные в `backend/.env`.

### Запуск через Docker

Из корня репозитория:

```bash
docker compose up -d --build
```

| Сервис | URL / порт |
|--------|------------|
| **Фронтенд** | http://localhost:3000 |
| **API (напрямую)** | http://localhost:8000/api/ |
| **MySQL** | `localhost:3306` (учётные данные в `docker-compose.yml`) |

При первом старте **backend** скрипт `docker-entrypoint.sh` ждёт MySQL, выполняет **миграции**, **collectstatic** и создаёт суперпользователя **`admin` / `admin`**, если его ещё нет.

Остановка:

```bash
docker compose down
```

Полный сброс контейнеров и **тома БД** (все данные MySQL удалятся):

```bash
docker compose down -v
```

### Локальная разработка (два терминала)

**Бэкенд** (`backend/`):

```bash
cd backend
python -m venv .venv
# Windows: .\.venv\Scripts\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
cp env.example .env
# SQLite: в .env задайте USE_SQLITE=True (и/или уберите DB_HOST)
python manage.py migrate
python manage.py runserver
```

**Фронтенд** (`frontend/`):

```bash
cd frontend
pnpm install   # или: npm install
pnpm dev       # или: npm run dev
```

Сайт: http://localhost:3000. Запросы к **`/api`** проксируются на `http://127.0.0.1:8000` через `next.config.ts` (см. **Настройка**).

---

## 📖 Использование

### Базовый URL API

- **Docker / браузер:** клиент ходит на **`/api`** того же origin, что и сайт (Next проксирует в контейнер бэкенда).
- **Явный URL:** переменная `NEXT_PUBLIC_API_URL` (например `http://127.0.0.1:8000/api`).

Относительно **`/api`** (без завершающего слэша в путях):

| Область | Методы | Путь |
|---------|--------|------|
| Регистрация | POST | `/auth/register` |
| Вход (JWT) | POST | `/auth/login` |
| Обновление токена | POST | `/auth/token/refresh` |
| Профиль | GET | `/auth/profile` |
| Проекты | CRUD | `/projects`, `/projects/{id}` |
| Блоки | CRUD | `/blocks`, `/blocks/{id}` |
| Деплой | POST | `/deploy` |

Админка: http://localhost:8000/admin/ — в Docker после первого запуска часто **`admin` / `admin`**.

---

## 🏗️ Архитектура

```
┌─────────────┐     /api (rewrite)      ┌─────────────┐
│   Next.js   │ ──────────────────────► │   Django    │
│  :3000      │                         │  Gunicorn   │
└─────────────┘                         │  :8000      │
                                        └──────┬──────┘
                                               │
                                        ┌──────▼──────┐
                                        │   MySQL     │
                                        │   :3306     │
                                        └─────────────┘
```

| Слой | Стек |
|------|------|
| Frontend | Next.js 16, React 19, Tailwind CSS, GrapesJS |
| Backend | Django 5, DRF, SimpleJWT, PyMySQL, Gunicorn |
| Данные | MySQL 8 (Docker) или SQLite (локально по желанию) |

```
Nimble/
├── backend/          # Django, Dockerfile, docker-entrypoint.sh
├── frontend/         # Next.js, Dockerfile
└── docker-compose.yml
```

---

## ⚙️ Настройка

### Бэкенд (`backend/.env` из `env.example`)

| Переменная | Назначение |
|------------|------------|
| `SECRET_KEY`, `DEBUG` | Базовые настройки Django |
| `USE_SQLITE=True` | SQLite вместо MySQL |
| `DB_*` | Подключение к MySQL, если SQLite не используется |

### Docker Compose

- **`BACKEND_INTERNAL_URL`** — при **сборке** образа фронта и в **рантайме** для прокси из контейнера фронта на `http://backend:8000`.
- **`CORS_ALLOWED_ORIGINS`** — дополнительные origin через запятую; по умолчанию учтены `localhost:3000` и `127.0.0.1:3000`.

### Фронтенд

- **`NEXT_PUBLIC_API_URL`** — если задана, клиент использует этот базовый URL вместо относительного `/api`.

---

## 🛠️ Устранение неполадок

| Проблема | Что сделать |
|----------|-------------|
| Ошибка сборки Docker: `parent snapshot ... does not exist` | Перезапустить Docker Desktop, выполнить `docker builder prune -f`, пересобрать образы. |
| Контейнер **backend** постоянно перезапускается на Windows | В репозитории для `*.sh` задан **LF**; в образе CR в `docker-entrypoint.sh` убирается через `sed`. |
| Вход работает локально, но не в Docker | Пересобрать **оба** образа после изменений URL; проверить `docker compose ps` — **backend** должен быть healthy. |
| Не ставится `mysqlclient` на Windows | В проекте используется **PyMySQL**, отдельный C-коннектор MySQL не нужен. |

---

## 🤝 Вклад в проект

1. Сделать fork и ветку от `main`.
2. Прогнать проверки / ручной сценарий для бэкенда и фронтенда.
3. Коммиты — атомарные; сообщения: `type(scope): краткое описание`.
4. Открыть PR с описанием изменений поведения.
5. При смене установки обновить документацию и примеры `.env`.

---

## 🙏 Команда

| Направление | Имя | GitHub |
|-------------|-----|--------|
| Frontend | Даниил | [@Fxshtro](https://github.com/Fxshtro) |
| Frontend | Павел | [@pavelsurron](https://github.com/pavelsurron) |
| Backend | Арсений | [@two_ghoul](https://github.com/two_ghoul) |
| Backend | Григорий | [@fofkejsje](https://github.com/fofkejsje) |

---

## 📄 Лицензия

Файл лицензии в репозитории не задан — при распространении проекта добавьте `LICENSE`.

---

## 📬 Контакты

Репозиторий: [github.com/Fxshtro/NimbleWebSite](https://github.com/Fxshtro/NimbleWebSite).  
Баги и идеи — через **Issues** и обсуждения там.

---

<div align="center">

**Built with ❤️ for developers**

[⬆ Наверх](#-us-nimble--english)

</div>
