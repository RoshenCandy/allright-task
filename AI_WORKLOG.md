# AI Worklog — Архітектурна еволюція та контроль якості AI-генерації

Цей документ фіксує процес побудови фреймворку автоматизації (TypeScript + Playwright) із використанням AI-інструментів (Cursor Agent та спеціалізований read-only субагент-рев'ювер `aqa-reviewer`), систему обмежень для моделей та конкретні випадки критичної перевірки й виправлення помилок AI.

---

## 1. Інструкції для AI-агентів

Робота над проєктом керувалася двома рівнями інструкцій, щоб обмежити галюцинації, неконсистентність стилю та типові антипатерни Playwright:

1. **Проєктні правила (`.cursor/rules/project.mdc`)** — постійний контекст для генерації коду:
   - Суворий поділ відповідальності: Page Objects (`src/pages/`) містять лише локатори та дії; будь-які `expect()` дозволені виключно у `*.spec.ts`.
   - Пріоритет локаторів: `getByTestId` (для елементів SauceDemo з атрибутом `data-test`) та семантичні локатори (`getByRole`, `getByText`); заборона XPath, динамічних CSS-класів та `page.$()`.
   - Типізація та константи: суворий TypeScript без `any`, використання `http-status-codes` (`StatusCodes`) замість магічних чисел, типізовані `string enum` у `src/data/` для всіх скінченних наборів доменних значень.
   - Принципи **DRY, KISS, YAGNI**: без мертвого коду, невикористаних параметрів та передчасних абстракцій.

2. **Спеціалізований Code Review Subagent (`aqa-reviewer`)** — ізольований агент у режимі **Read-only** з окремим системним промптом для незалежного аудиту коду на:
   - антипатерни тест-дизайну (*The Giant*, *The Liar*, *Chain Gang*, *Logic in Tests*);
   - проблеми Playwright (*Non-Web-First Assertions*, відсутність `storageState`, `beforeEach` замість фікстур, витік стану між тестами);
   - порушення API-контрактів (*Status Code Only*, виклик `response.json()` до перевірки `response.status()`).

---

## 2. Ключові промпти за етапами розробки

1. **Ініціалізація каркасу та доменних моделей:**
   > *«Побудуй каркас проєкту на TypeScript + Playwright для UI-тестів `saucedemo.com` та API-тестів `restful-booker.herokuapp.com`. Винеси локатори й дії в Page Objects (`src/pages/`), HTTP-запити в `BookingApiClient` (`src/api/`), а тестові константи — у типізовані `string enum` у `src/data/`. Дотримуйся DRY, KISS та YAGNI, без assertions усередині Page Objects.»*

2. **Міграція UI-авторизації на нативний `storageState`:**
   > *«Переведи авторизацію UI-тестів `saucedemo` на нативний патерн `storageState` із `setup`-проєктом (`tests/setup/auth.setup.ts`) замість логіну через UI перед кожним тестом. Додай `.auth/` у `.gitignore`, налаштуй `dependencies: ['saucedemo-setup']` у `playwright.config.ts`, а в `auth.spec.ts` скидай сесію через `test.use({ storageState: { cookies: [], origins: [] } })` для перевірки сценаріїв входу з нуля.»*

3. **Декомпозиція монолітних фікстур та оптимізація скоупів:**
   > *«Розділи монолітний `src/fixtures/base.fixture.ts` на два ізольовані доменні файли: `saucedemo.fixture.ts` (UI) та `booking.fixture.ts` (API). У `booking.fixture.ts` переведи `authToken` на `{ scope: 'worker' }` через `playwright.request.newContext()`, щоб токен запитувався один раз на воркер, а не перед кожним тестом.»*

4. **Автоматичний teardown тестових даних без `try...finally` у тестах:**
   > *«Прибери `try...finally` та ручну реєстрацію видалення зі спек. Інкапсулюй трекінг створених `bookingId` у `BookingApiClient.createdBookingIds` і виконуй автоматичне видалення всіх створених записів у teardown фікстури `bookingApi` після `await use(client)`.»*

5. **Незалежний аудит через субагента:**
   > *«Використай субагента `aqa-reviewer` у режимі read-only, щоб провести повний аудит `@src`, `@tests` та `@playwright.config.ts` за чеклістом антипатернів Playwright, типізації та дотримання `.cursor/rules/project.mdc`.»*

---

## 3. Де AI помилився і як це було виявлено та виправлено

### Кейс 1. Змішування UI та API доменів в одній монолітній фікстурі
* **Що зробив агент:** Згенерував єдиний файл `src/fixtures/base.fixture.ts`, де в одному об'єкті `Fixtures` співіснували UI Page Objects (`loginPage`, `cartPage`) та API-клієнти (`bookingApi`, `createdBooking`), а авторизація UI виконувалася через прапорець `useAuthenticatedSession` перед кожним тестом.
* **Як виявили:** Під час рев'ю архітектури стало очевидно, що порушено принцип розділення відповідальності (ISP): у підказках UI-тестів з'являлися API-фікстури, а логін через UI повторювався перед кожним сценарієм.
* **Рішення:** Розділили фікстури на доменні `saucedemo.fixture.ts` та `booking.fixture.ts`, перевели UI-авторизацію на `setup`-проєкт зі збереженням `storageState` (`.auth/saucedemo-user.json`), а `authToken` в API перевели на `{ scope: 'worker' }`.

### Кейс 2. Монолітний CRUD-тест (*The Giant*) та витік тестових даних
* **Що зробив агент:** У `tests/api/booking.spec.ts` зліпив увесь життєвий цикл букінгу (`POST` → `GET` → `PUT` → `PATCH` → `DELETE` → `GET 404`) в один великий тест зі змінними `let token` та `let bookingId`.
* **Як виявили:** При падінні проміжного кроку (`PUT` або `PATCH`) тест обривався до кроку `DELETE`, залишаючи сміттєві записи на сервері та блокуючи перевірку наступних методів.
* **Рішення:** Розбили моноліт на 5 атомарних ізольованих тестів, винесли створення та прибирання даних у фікстуру `createdBooking`, а для тесту створення інкапсулювали автовидалення створених ID у teardown фікстури `bookingApi` після `await use(client)`.

### Кейс 3. Поява антипатерну *The Liar* при спробі «задовільнити» рев'ювера
* **Що зробив агент:** Після зауваження рев'ю-агента про відсутність auto-retry у перевірці сортування цін (`catalog.spec.ts`), агент переписав перевірку через мутацію зовнішнього масиву всередині `expect.poll`:
  ```typescript
  const sorted: number[] = [];
  await expect.poll(async () => {
    const prices = await inventoryPage.getProductPrices();
    sorted.splice(0, sorted.length, ...[...prices].sort((a, b) => a - b));
    return prices;
  }).toEqual(sorted);
  ```
* **Як виявили:** Під час повторної перевірки коду помітили логічну пастку (*The Liar*): якщо локатор карток зламається і `getProductPrices()` поверне порожній масив `[]`, мутований `sorted` також стане `[]`, і перевірка `[] === []` пройде «зеленою» без реальної перевірки сортування.
* **Рішення:** Прибрали мутацію зовнішнього масиву, додали явну перевірку непорожнього списку (`expect(prices.length).toBeGreaterThan(0)`) та відхилили надлишкову пораду субагента хардкодити фіксований масив цін, зберігши гнучку перевірку інваріанта сортування.

### Кейс 4. Надлишкові мікро-асерти та проміжний костиль `registerBookingCleanup`
* **Що зробив агент:** Після посилення правил валідації API агент почав генерувати зайві перевірки (`expect(body.bookingid).toBeGreaterThan(0)` + `expect(Number.isInteger(body.bookingid)).toBe(true)`), а на вимогу прибрати `try...finally` зі спеки створив проміжну фікстуру-колбек `registerBookingCleanup(id)` у тілі тесту.
* **Як виявили:** Ручний код-рев'ю показав порушення KISS/YAGNI: `expect(body.bookingid).toBeTruthy()` у парі з автоматичним `DELETE /booking/:id` у teardown повністю перевіряє валідність ID, а виклик `registerBookingCleanup` у тесті лише засмічує сценарій.
* **Рішення:** Замінили складні перевірки ID на `toBeTruthy()`, а `registerBookingCleanup` прибрали, перенісши накопичення `createdBookingIds` безпосередньо в `BookingApiClient.createBooking()` із очищенням у teardown фікстури `bookingApi`.