# CLAUDE.md

@AGENTS.md

Сайт дитячого табору «Проєкт Табір»: Next.js (App Router), 3D на three.js, без бази даних. Огляд — `README.md`
і `docs/00-ohliad.md`. Документація та тексти сайту — українською, коміти — англійською (conventional commits).

## Сервер і деплой

Перед будь-якою роботою із сервером прочитай `docs/06-server-i-deploy.md`: там доступ, команди, відкат, CI/CD.

- Вхід: `ssh project-camp` (псевдонім у `~/.ssh/config` на комп'ютері Євгена) або `ssh deploy@<домен>`.
- На сервері все в `/opt/project-camp`: `docker-compose.yml`, `Caddyfile`, `release.sh`, `.env`, `data/`.
- Контейнери: `web` (сайт) і `caddy` (HTTPS). Стан: `docker compose ps`, логи: `docker compose logs --tail 100 web`.
- `docker-compose.yml`, `Caddyfile` і `release.sh` змінюй у `deploy/` цього репозиторію, не на сервері: кожен
  деплой перезаписує їх. Лише на сервері живуть `.env` і `data/`.

## Дизайн

`DESIGN.md` — єдине джерело візуальних рішень. Прочитай його розділ «How to read this file» перед будь-якою зміною
вигляду. Після правки токенів онови `src/app/tokens.css` (експорт із `DESIGN.md`). Хто що вирішив:
`.design/brand-decisions.md`.

## Заборони

- Не видаляй і не перезаписуй `/opt/project-camp/data`: там справжні заявки з даними дітей, резервних копій немає.
- Не роби `docker compose down -v`: зникнуть сертифікати HTTPS.
- Репозиторій публічний: не коміть ключі, токени, `.env`, IP сервера, заявки та реквізити ФОПів.
- Не надсилай тестових заявок на робочий сайт: вони займають місця на заїздах.

## Verification

Перед тим як казати «готово»:

- `npm test`
- `npm run typecheck`
- `npm run build` — якщо змінював конфіг, залежності або Dockerfile
- скріншот сторінки в браузері — якщо змінював вигляд

Якщо хоч одна перевірка червона, виправ і запусти знову.
