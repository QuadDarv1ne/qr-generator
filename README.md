# QR Generator

Интерактивное веб-приложение для генерации настраиваемых `QR-кодов` с возможностью кастомизации внешнего вида, добавления логотипа и экспорта в нескольких форматах.

## Возможности

- 12 типов данных и 8 шаблонов, которые заполняют форму
- Дизайн: цвета и градиенты, 11 форм точек, логотип, коррекция ошибок, пресеты печати
- Промо-постеры: 23 бренда, мульти-QR до 6 кодов, ZIP всех брендов. Постер — PNG, JPG или PDF; векторный SVG есть у обычного QR-кода
- Сканер, история, пакетная генерация, горячие клавиши (список — Ctrl+/)
- REST API: `/api/qr` и `/api/promo`

## Стек технологий

| Компонент       | Технология         |
|-----------------|--------------------|
| Фреймворк       | [Next.js 16](https://nextjs.org/) (App Router) |
| Язык            | TypeScript         |
| Стили           | Tailwind CSS       |
| UI-компоненты   | [shadcn/ui](https://ui.shadcn.com/) |
| State           | Zustand (с персистентностью) |
| Иконки          | Lucide React       |
| Сервер          | Caddy              |

## Быстрый старт

### Требования

- [Bun](https://bun.sh/) 1.2+ (проект собирается и тестируется через Bun)
- либо [Node.js](https://nodejs.org/) 20+ с `npm`

### Установка

```bash
# Клонировать репозиторий
git clone https://github.com/QuadDarv1ne/qr-generator.git
cd qr-generator

# Установить зависимости
bun install

# Запустить сервер разработки
bun run dev
```

Откройте [http://localhost:3000](http://localhost:3000) в браузере.

## Структура проекта

```
qr-generator/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── api/qr/             # API генерации QR (GET/POST /api/qr)
│   │   ├── api/promo/          # API промо-постеров (GET/POST /api/promo)
│   │   ├── globals.css         # Глобальные стили
│   │   ├── layout.tsx          # Корневой layout (SEO, метаданные)
│   │   ├── manifest.ts         # PWA-манифест
│   │   ├── sitemap.ts          # Sitemap для поисковиков
│   │   └── page.tsx            # Главная страница
│   ├── components/
│   │   ├── qr/                 # Компоненты генерации QR
│   │   │   ├── batch-panel.tsx        # Пакетная генерация (ZIP/PDF-сетка)
│   │   │   ├── color-panel.tsx        # Панель цветов (схемы, прозрачность)
│   │   │   ├── data-forms.tsx         # Формы ввода данных
│   │   │   ├── design-panel.tsx       # Панель дизайна
│   │   │   ├── export-panel.tsx       # Панель экспорта (PNG/JPG/SVG/PDF/буфер/поделиться)
│   │   │   ├── history-panel.tsx      # История QR-кодов
│   │   │   ├── logo-panel.tsx         # Панель логотипа
│   │   │   ├── promo-panel.tsx        # Панель промо-режима (брендированный постер)
│   │   │   ├── qr-data-preview.tsx   # Предпросмотр сырых данных
│   │   │   ├── preview-column.tsx    # Колонка предпросмотра и экспорта (одна на все ширины)
│   │   │   ├── qr-preview.tsx        # Предпросмотр QR + проверка сканируемости
│   │   │   ├── scanner-panel.tsx     # Сканер QR (фото/камера) + импорт
│   │   │   ├── settings-panel.tsx    # Общие настройки
│   │   │   ├── templates-panel.tsx   # Быстрые шаблоны данных (8 пресетов)
│   │   │   └── type-selector.tsx     # Выбор типа данных
│   │   ├── theme-provider.tsx  # Провайдер темы (next-themes)
│   │   ├── theme-toggle.tsx    # Переключатель темы
│   │   └── ui/                 # используемые компоненты shadcn/ui
│   ├── hooks/
│   │   └── use-keyboard-shortcuts.ts # Глобальные горячие клавиши
│   └── lib/
│       ├── qr-encoders.ts      # Логика кодирования данных
│       ├── qr-encoders.test.ts # Юнит-тесты кодировщиков
│       ├── qr-importer.ts      # Распознавание содержимого QR (импорт из сканера)
│       ├── qr-importer.test.ts # Юнит-тесты импортёра
│       ├── qr-promo-renderer.ts # Рендерер брендированного промо-постера (single + multi-QR)
│       ├── qr-promo-renderer.test.ts # Юнит-тесты промо-рендерера (19 тестов)
│       ├── qr-promo-svg.ts     # Серверный SVG-рендерер промо-постеров
│       ├── qr-promo-svg.test.ts
│       ├── qr-templates.test.ts
│       ├── qr-renderer.ts      # Рендеринг QR на Canvas + генерация векторного SVG
│       ├── qr-store.ts         # State-менеджмент (Zustand + persist)
│       └── qr-types.ts         # Типы и справочники (включая 23 промо-бренда)
├── public/                     # Статические файлы
├── download/                   # Готовые промо-изображения (PNG)
├── scripts/
│   ├── copy-standalone.mjs     # Копирование статики в standalone-сборку (кроссплатформенно)
│   ├── render-page.py          # Снимок страницы через Playwright (для отладки)
│   ├── capture-brand.py        # Снимок промо-постера конкретного бренда (устаревший)
│   ├── capture-canvas.py       # Снимок видимого canvas (с флагом --frame)
│   ├── capture-promo-mode.py   # Снимок конкретного бренда или multi-QR режима
│   ├── capture-multi-qr.py     # Снимок мульти-QR постера (4 бренда)
│   ├── capture-new-features.py # Снимок шаблонов, тем и ZIP-экспорта брендов
│   └── verify-promo.py         # Проверка рендера промо-постера (pixel-ratio + скриншоты)
├── Dockerfile                  # Многоступенчатая сборка production-образа
├── amvera.yml                  # Конфигурация развёртывания на Amvera Cloud
├── Caddyfile                   # Конфигурация Caddy
└── next.config.ts              # Конфигурация Next.js
```

## REST API

Программная генерация QR-кодов (SVG по умолчанию, PNG при `format=png`, JPG при `format=jpg`):

```
GET /api/qr?data=https://example.com&size=1024&foreground=%23000000&background=%23FFFFFF
```

| Параметр           | Описание                                    | По умолчанию |
|--------------------|---------------------------------------------|--------------|
| `data`             | Содержимое QR-кода (обязательный)           | —            |
| `size`             | Размер изображения, px (128–4096)           | `1024`       |
| `format`           | `svg`, `png` или `jpg`                      | `svg`        |
| `mode`             | `solid` или `gradient`                      | `solid`      |
| `foreground`       | Цвет кода (hex)                             | `#000000`    |
| `background`       | Цвет фона (hex)                             | `#FFFFFF`    |
| `gradientStart`    | Начальный цвет градиента                    | `#000000`    |
| `gradientEnd`      | Конечный цвет градиента                     | `#4F46E5`    |
| `gradientType`     | `linear` или `radial`                       | `linear`     |
| `gradientRotation` | Угол градиента (0–360)                      | `0`          |
| `dotShape`         | Форма точек                                 | `square`     |
| `eyeFrame`         | Форма рамки глаза                           | `square`     |
| `eyeBall`          | Форма ядра глаза                            | `square`     |
| `ec`               | Коррекция ошибок: `L`, `M`, `Q`, `H`        | `M`          |
| `margin`           | Отступ, % от размера (0–20)                 | `8`          |
| `transparent`      | Прозрачный фон: `1` или `0`                 | `0`          |

Пример:

```bash
# Векторный SVG
curl "https://your-domain/api/qr?data=HELLO&size=2048&dotShape=dots&ec=H" -o qr.svg

# Растровый PNG
curl "https://your-domain/api/qr?data=HELLO&size=2048&format=png" -o qr.png

# Растровый JPG
curl "https://your-domain/api/qr?data=HELLO&size=2048&format=jpg" -o qr.jpg
```

## REST API — Промо-постеры

Для программной генерации брендированных промо-постеров используйте `GET /api/promo` или `POST /api/promo`:

```
GET /api/promo?data=https://example.com&brand=youtube&format=png&size=1080
```

| Параметр       | Описание                                              | По умолчанию |
|----------------|-------------------------------------------------------|--------------|
| `data`         | Содержимое QR-кода (обязательный)                     | —            |
| `brand`        | ID бренда (youtube, telegram, github, tbank и др.)    | `youtube`    |
| `size`         | Размер постера, px (256–2048)                         | `1080`       |
| `format`       | `png`, `jpg` или `svg`                                | `png`        |
| `ec`           | Коррекция ошибок: `L`, `M`, `Q`, `H`                  | `H`          |
| `margin`       | Отступ QR, % (0–20)                                   | `8`          |
| `dotShape`     | Форма точек QR                                        | `square`     |
| `label`        | Своя подпись (переопределяет брендовую)               | —            |
| `subtitle`     | Своё название сверху                                  | —            |
| `accent`       | Свой цвет акцента (#RRGGBB)                           | —            |
| `bg`           | Цвет фона постера                                     | `#000000`    |
| `font`         | `handwriting` или `bold`                              | `handwriting`|
| `scanMe`       | Показывать «SCAN ME»: `1`/`0`                         | `1`          |
| `arrow`        | Показывать стрелку: `1`/`0`                           | `1`          |
| `showLabel`    | Показывать подпись: `1`/`0`                           | `1`          |
| `frame`        | Цветная рамка вокруг QR: `1`/`0`                      | `0`          |

Примеры:

```bash
# YouTube-постер в PNG
curl "https://your-domain/api/promo?data=https://youtube.com/@test&brand=youtube&format=png&size=1080" -o youtube.png

# Telegram-постер с градиентом
curl "https://your-domain/api/promo?data=https://t.me/test&brand=telegram&format=png" -o telegram.png

# ТБанк-постер
curl "https://your-domain/api/promo?data=https://tbank.ru/sbp/test&brand=tbank&format=png" -o tbank.png
```

Мульти-QR постер — `POST /api/promo` с JSON-телом (`multiQr: true`, массив `entries`). Полный список из 23 брендов: `youtube`, `rutube`, `vkvideo`, `vk`, `github`, `orcid`, `telegram`, `whatsapp`, `max`, `tbank`, `stepik`, `plvideo`, `taplink`, `discord`, `twitch`, `x`, `instagram`, `linkedin`, `facebook`, `tiktok`, `chess`, `maestro7it`, `custom`.

## Переменные окружения

| Переменная      | Описание                        | Пример                        |
|-----------------|---------------------------------|-------------------------------|
| `SITE_URL`      | URL сайта для SEO/Open Graph    | `https://qr-generator.example` |

## Тестирование

Юнит-тесты (Bun): кодировщики, импортёр, промо-рендерер (canvas и SVG), REST API
(`/api/qr`, `/api/promo` — вызываются напрямую, dev-сервер не нужен), шаблоны и
горячие клавиши — всего 158 тестов:

```bash
bun test
```

## Сборка и запуск

```bash
# Проверка линта
bun run lint

# Сборка production-версии
bun run build

# Запуск production-сервера
bun start
```

## Развёртывание

### Docker (в любой среде)

Многоступенчатый `Dockerfile` собирает standalone-образ (Next.js + Bun):

```bash
docker build -t qr-generator .
docker run -d -p 3000:3000 --name qr-generator qr-generator
```

Приложение слушает порт `3000`.

### Amvera Cloud

В корне репозитория лежит файл `amvera.yml` — при подключении репозитория к
[Amvera](https://amvera.ru) платформа автоматически соберёт проект по `Dockerfile`
и запустит контейнер на порту `3000`. Дополнительных настроек не требуется —
приложение не использует базу данных и переменные окружения.

## Лицензия

MIT — см. [LICENSE](https://github.com/QuadDarv1ne/qr-generator/blob/main/LICENSE).

Copyright (c) 2026 Дуплей Максим Игоревич - Dupley Maxim Igorevich (maestro7it, quadd4rv1n7).