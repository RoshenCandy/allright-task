# Playwright TypeScript Automation Suite (SauceDemo UI + Restful Booker API)

Фреймворк автоматизації UI та API тестів на базі **TypeScript + Playwright** із доменним розділенням фікстур, нативним `storageState`, worker-scoped API-авторизацією та автоматичним teardown тестових даних.

---

## Швидкий старт (Zero-Config)

Проєкт не потребує ручного створення `.env` чи налаштування секретів для локального запуску — усі публічні URL та тестові дефолти підхоплюються автоматично через `src/helpers/env.ts`.

```bash
# 1. Встановлення залежностей
npm ci

# 2. Встановлення браузера Chromium
npx playwright install --with-deps chromium

# 3. Запуск усіх тестів (UI + API)
npm test
```

### Корисні команди

```bash
# Запуск лише UI-тестів (SauceDemo)
npm run test:saucedemo

# Запуск лише API-тестів (Restful Booker)
npm run test:restful-booker

# Відкрити HTML-звіт останнього прогону
npm run report
```

*(За потреби URL та паролі можна перевизначити локально через `.env` — див. `.env.example`.)*

---

## Архітектура проєкту

```text
├── .cursor/rules/          # Правила генерації коду для AI-агентів
├── .github/workflows/      # CI-пайплайн (GitHub Actions)
├── src/
│   ├── api/                # HTTP-клієнт (BookingApiClient) та контракти типів
│   ├── data/               # Доменні константи (типізовані string enum)
│   ├── fixtures/           # Ізольовані доменні фікстури (saucedemo, booking)
│   ├── helpers/            # Конфігурація середовища (getEnv) та фабрики даних
│   └── pages/              # Page Objects (лише локатори та дії, без expect)
├── tests/
│   ├── setup/              # auth.setup.ts — збереження UI-сесії (storageState)
│   ├── ui/                 # UI-спеки SauceDemo
│   └── api/                # API-спеки Restful Booker
├── AI_WORKLOG.md           # Історія роботи з AI, ключові промпти та розбір помилок
└── playwright.config.ts    # Конфігурація проєктів та репортерів
```

### Ключові технічні рішення
* **Ізоляція доменів:** UI та API тести мають окремі фікстури (`saucedemo.fixture.ts`, `booking.fixture.ts`) і не перетинаються залежностями.
* **Швидка авторизація:** UI-тести використовують `setup`-проєкт (`tests/setup/auth.setup.ts`) зі збереженням `storageState`; API-тести кешують токен у `authToken` зі скоупом `{ scope: 'worker' }`.
* **Автоматичний teardown без `try...finally`:** `BookingApiClient` відстежує всі створені під час тесту `bookingid` (`createdBookingIds`), а фікстура `bookingApi` гарантовано видаляє їх після завершення тесту.

---

## Покриття тестами

### Що покрито
* **UI (SauceDemo):**
  * Авторизація: успішний вхід (`standard_user`), заблокований користувач (`locked_out_user`), невалідні облікові дані.
  * Каталог: сортування товарів за ціною та перевірка інваріанта порядку.
  * Кошик і чекаут: додавання/видалення товарів, повний E2E-сценарій оформлення замовлення.
* **API (Restful Booker):**
  * Атомарний CRUD-життєвий цикл (`POST`, `GET`, `PUT`, `PATCH`, `DELETE`) з перевіркою статусів і тіла відповідей.
  * Негативні сценарії: запити без токена авторизації, звернення до неіснуючого ID.

### Що свідомо не покрито
* **Дефектні тест-акаунти SauceDemo** (`problem_user`, `performance_glitch_user`, `error_user`, `visual_user`) — вони навмисно зламані для дослідницького тестування; тримати на них регресійні автотести без окремого тест-плану недоцільно.
* **Кросбраузерність (Firefox / WebKit) та мобільні в'юпорти** — для швидкого CI-прогону активовано `chromium`; додаткові рушії легко підключаються в `playwright.config.ts`.
* **Візуальна регресія (`toHaveScreenshot`) та навантажувальне тестування** — поза скоупом функціонального E2E/API сьюта.

---

## Знайдені баги

<a id="bug-delete-returns-201"></a>

### 1. `[API] DELETE /booking/:id повертає 201 Created замість 200 OK або 204 No Content`
* **Кроки:**
  1. Створити бронювання через `POST /booking` та отримати `bookingid`.
  2. Отримати токен через `POST /auth`.
  3. Надіслати `DELETE /booking/{bookingid}` із валідним `Cookie: token={token}`.
* **Очікуваний результат:** Статус `204 No Content` або `200 OK`.
* **Фактичний результат:** Статус `201 Created` з текстом `Created` у тілі відповіді. *(У тесті зафіксовано актуальну поведінку `StatusCodes.CREATED`, щоб не ламати CI на відомому базі стороннього стенду).*

<a id="bug-delete-missing-returns-405"></a>

### 2. `[API] Видалення неіснуючого бронювання повертає 405 Method Not Allowed замість 404 Not Found`
* **Кроки:**
  1. Отримати валідний токен через `POST /auth`.
  2. Надіслати `DELETE /booking/99999999` (неіснуючий або вже видалений ID) із валідним токеном.
* **Очікуваний результат:** Статус `404 Not Found`.
* **Фактичний результат:** Статус `405 Method Not Allowed` з текстом `Method Not Allowed`.

<a id="bug-empty-cart-checkout"></a>

### 3. `[UI] SauceDemo дозволяє оформити замовлення з порожнім кошиком`
* **Кроки:**
  1. Авторизуватися під `standard_user`.
  2. Не додаючи жодного товару, відкрити кошик (`/cart.html`).
  3. Натиснути `Checkout`, заповнити поля `First Name`, `Last Name`, `Postal Code` і натиснути `Continue` → `Finish`.
* **Очікуваний результат:** Кнопка `Checkout` заблокована при порожньому кошику або система показує помилку валідації.
* **Фактичний результат:** Замовлення успішно оформлюється на суму `$0.00` з повідомленням `Thank you for your order!`.

---

## CI/CD (GitHub Actions)

Workflow налаштовано у `.github/workflows/playwright.yml`:
* **Тригери:** автоматичний запуск на кожен `push` (усі гілки) і вручну через `workflow_dispatch`.
* **Concurrency:** один активний прогін на гілку (`github.workflow` + `github.ref`); новий пуш скасовує попередній (`cancel-in-progress: true`).
* **Середовище:** `ubuntu-latest`, офіційний контейнер Playwright (`mcr.microsoft.com/playwright:v1.65.1-noble`) з `--ipc=host`, таймаут джоби 60 хв.
* **Залежності:** кеш `node_modules` за хешем `package-lock.json`; `npm ci` виконується лише при cache miss.
* **Прогін:** `npm test` — усі UI (SauceDemo) та API (Restful Booker) тести.
* **Артефакти:** після прогону (успіх або падіння, але не при cancel) завантажуються `playwright-report/` і `test-results/` зі строком зберігання 14 днів.

---

## AI-розробка та аудит

Інструкції для AI-агентів, ключові промпти та розбір реальних помилок генерації задокументовано в окремому файлі: **[AI_WORKLOG.md](./AI_WORKLOG.md)**.

## Бонус: Мультиагентний пайплайн (`/testcase-to-spec`)

У `.cursor/` налаштовано 3-етапний агентний конвеєр, який перетворює текстовий тест-кейс (кроки + очікуваний результат) на готовий, перевірений Playwright-тест без ручного написання коду.

### Склад та порядок роботи
Оркестратор `.cursor/commands/testcase-to-spec.md` послідовно викликає трьох субагентів:

1. **`aqa-generator`** (`.cursor/agents/aqa-generator.md`) — читає `.cursor/rules/project.mdc`, наявні фікстури, Page Objects та API-клієнт. Для UI-сценаріїв підключається через **Playwright MCP**, проходить кроки в реальному браузері для верифікації локаторів і генерує тест із тегом `{ tag: '@generated' }` (додає в існуючий spec або створює `generated.<name>.spec.ts`).
2. **`aqa-healer`** (`.cursor/agents/aqa-healer.md`) — запускає `npx playwright test` для створеного файлу й ітеративно виправляє помилки компіляції чи падіння (до 3 спроб) без порушення правил проєкту.
3. **`aqa-reviewer`** (`.cursor/agents/aqa-reviewer.md`) — виконує read-only аудит коду на антипатерни та відповідність `.cursor/rules/project.mdc`. Якщо є критичні зауваження, повертає їх у `aqa-healer` на доопрацювання та повторний прогон.

### Запуск
* **Генерація в Cursor Chat:** `/testcase-to-spec` + текст тест-кейсу. Агент сам створить автотест, запустить, прорев'ювить та приведе до ладу
### Результат роботи пайплайну
Через `/testcase-to-spec` згенеровано та перевірено 3 тести (усі промарковані тегом `@generated`):
* **UI:** додавання товару в кошик зі сторінки деталей (`Sauce Labs Bike Light`) та перевірка стану після повернення в каталог.
* **UI:** валідація порожнього поля `First Name` на першому кроці чекауту (`Error: First Name is required`).
* **API:** фільтрація бронювань через `GET /booking` за query-параметрами `firstname` та `lastname` з автоматичним teardown.

**Нюанс під час генерації:** при створенні API-тесту виникла помилка TypeScript — `interface BookingFilterParams` з опціональними полями не сумісний напряму з типом `params` у `request.get()` Playwright (відсутня індексна сигнатура та можливий `undefined`). `aqa-healer` спершу обійшов це через type assertion (`as`), а потім переускладнив окремим хелпером; фінально рішення спрощено до передачі через нативний `URLSearchParams`:

```typescript
async getBookings(params?: BookingFilterParams) {
  const searchParams = new URLSearchParams();
  Object.entries(params ?? {}).forEach(([k, v]) => v !== undefined && searchParams.set(k, v));
  return this.request.get('/booking', { params: searchParams });
}
```
