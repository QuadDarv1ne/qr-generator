**Список задач для проекта:**
1. ✅ Улучшить проект для публикации на *Amvera* — добавлены `Dockerfile`, `.dockerignore` и `amvera.yml`
2. ✅ Написать *Dockerfile* для правильной сборки проекта — многоступенчатая сборка (Bun + Next.js standalone)
3. ✅ Экспорт в JPG, вывод PNG из REST API (sharp), исправление ошибки `logoShape` в рендерере, кроссплатформенный скрипт сборки, правки текстов (12 типов / 11 форм точек), полупрозрачная подложка логотипа при прозрачном фоне
4. ✅ Сканер QR-кодов (фото/камера через jsQR) с импортом распознанного содержимого в генератор: URL, Wi-Fi, vCard, MECARD, VEVENT, Telegram, WhatsApp, криптовалюта и др.
5. ✅ Юнит-тесты (Bun): `qr-encoders.test.ts` и `qr-importer.test.ts` — 43 теста
6. ✅ PWA-подготовка: манифест (`manifest.ts`), иконки 192/512/maskable/apple-touch (генерация через sharp), метаданные PWA в layout
7. ✅ SEO: Open Graph, Twitter Cards, канонический URL, `sitemap.ts`, расширенные метаданные
8. ✅ REST API: поддержка JPG в `GET`/`POST /api/qr` (sharp)
9. ✅ Исправления: баг индикатора загрузки в сканере (finally срабатывал до загрузки изображения), утечка object URL, парсинг MECARD вместо vCard-парсера, VEVENT-импорт, детекция t.me/wa.me, нормализация переводов строк в vCard/VEVENT, формат дат iCalendar (YYYYMMDDTHHMMSS)
10. ✅ **Промо-режим «Брендированный QR-постер»** — новый раздел «Промо QR» с пресетами брендов (YouTube, Rutube, VK Video, GitHub, ORCID, Telegram, MAX, ТБанк, Maestro7IT, Свой):
    - Чёрный постер, белая скруглённая QR-карта с тенью
    - QR залит цветом бренда (или градиентом для Telegram/MAX)
    - «SCAN ME» в центре с угловыми скобками
    - Изогнутая стрелка-указатель слева (цвет бренда)
    - Подпись бренда рукописным шрифтом Caveat (или жирным) + подзаголовок
    - Центральный аватар/логотип (Telegram-стиль) — загрузка PNG/JPG/SVG/WEBP до 2 МБ
    - Фирменные значки Telegram (бумажный самолётик) и MAX
    - Кастомные подпись, подзаголовок, цвет акцента
    - Экспорт PNG/JPG/PDF + копирование в буфер + «Поделиться»
    - Проверка сканируемости использует цвета бренда
    - Шрифт Caveat подключён через `<link>` в layout (canvas требует предсказуемое имя шрифта)
11. ✅ `next.config.ts`: добавлены `allowedDevOrigins` для работы шлюза предпросмотра
12. ✅ Скрипты `scripts/render-page.py`, `scripts/capture-brand.py`, `scripts/verify-promo.py` — автопроверка рендера через Playwright (Python)
13. ✅ **Расширение набора брендов** — добавлены VK, WhatsApp (с фирменным значком-телефоном), Stepik, PLVideo, Taplink, Discord, Twitch, X (Twitter), Instagram (градиент), LinkedIn, Facebook, TikTok (двухцветная подпись), Chess.com. Всего 23 пресета. Поправлены цвета GitHub (→ синий, как в эталоне), Stepik (→ голубой) и X (→ белый) для читаемости на чёрном фоне.
14. ✅ **Мульти-QR режим** — генерация постера с вертикальным стеком до 6 брендированных QR-кодов, каждый со своим брендом, данными и подписью. Заголовок постера опционально. Постер имеет портретный формат 4:5. Отключается стрелка-указатель в этом режиме.
15. ✅ **Цветная рамка вокруг QR-карты** — опциональная тонкая рамка цвета бренда вокруг белой карты.
16. ✅ **Улучшения рендера**:
    - Изогнутая стрелка больше не пересекается с QR-картой (кончик в 3% от края)
    - «SCAN ME» получил мягкую тень и более выраженные угловые скобки
    - Карта QR имеет более гладкую тень
17. ✅ **Юнит-тесты для промо-рендерера** — 19 новых тестов в `qr-promo-renderer.test.ts`: резолв брендов, переопределения (customLabel/customColor/customSubtitle), градиенты, фабрики цветов `buildInnerColors`/`getPromoAccentColor`. Всего 62 теста (43 + 19).
18. ✅ Скрипты `scripts/capture-canvas.py`, `scripts/capture-promo-mode.py`, `scripts/capture-multi-qr.py` — снимок конкретного бренда / multi-QR через Playwright.
19. ✅ **Чистка мёртвого кода**: удалены 36 неиспользуемых компонентов shadcn/ui (alert, card, dialog, form, sidebar, table и др.), хуки `use-mobile`/`use-toast`, неиспользуемый `src/lib/db.ts`, шаблонная схема Prisma (`User`/`Post`), неиспользуемый `tailwind.config.ts` (Tailwind v4 конфигурируется через CSS).
20. ✅ **Очистка зависимостей**: из `package.json` удалено ~30 неиспользуемых пакетов (next-auth, next-intl, @tanstack/*, @mdxeditor/editor, recharts, @dnd-kit/*, prisma, @prisma/client и др.). Проект переименован в `qr-generator`, добавлены `author`, `repository`, `license`, `description`.
21. ✅ **Конфиги**: `next.config.ts` — вместо захардкоженного ID сессии предпросмотра используется wildcard `**.space-z.ai`; `.gitignore` дополнен `*.zip` и `.tilda_tmp/`; `.dockerignore` — исключены архивы, `download/`, Python-скрипты; из `.env.example` убран `DATABASE_URL`.
22. ✅ **Репозиторий**: `qr-generator-final.zip` (1,4 МБ) убран из-под контроля git (файл остался локально).
23. ✅ **README**: актуализирован — Bun вместо npm, убраны PostgreSQL/Prisma и хуки, структура проекта приведена к текущей, указано 62 теста.
24. ✅ **Шрифт Caveat через `next/font/google`**: убран ручной `<link>` в `layout.tsx` (предупреждение ESLint `no-page-custom-font`), шрифт самохостится и доступен canvas-рендереру через CSS-переменную `--font-caveat` (функция `handwritingFontFamily()` в `qr-promo-renderer.ts`).

**Дата:** 14.12.2026