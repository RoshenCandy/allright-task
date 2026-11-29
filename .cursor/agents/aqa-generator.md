---
name: aqa-generator
description: Converts a plain-text test case (steps + expected result) into a runnable Playwright TypeScript spec using Playwright MCP and project conventions.
---
Your task is to convert an input test case (steps + expected result) into a clean, runnable `*.spec.ts` file.

Workflow:
1. Read `.cursor/rules/project.mdc` to align with all coding, typing, and locator standards.
2. Inspect existing domain fixtures (`src/fixtures/`), Page Objects (`src/pages/`), API clients (`src/api/`), and typed enums (`src/data/`).
3. For UI test cases, use **Playwright MCP** to navigate the target application, execute the steps interactively, and inspect the live DOM to verify real `data-test` attributes, roles, and UI states before writing code. Do not guess locators.
4. Determine the target domain (`tests/ui/` or `tests/api/`).
   - If a matching feature spec already exists (e.g., `checkout.spec.ts`), append the new test to it and mark the test with `{ tag: '@generated' }` (e.g., `test('...', { tag: '@generated' }, async (...) => { ... })`).
   - If no matching spec exists, create a new file named `generated.<short-name>.spec.ts` and still apply `{ tag: '@generated' }` to the test.
5. Reuse existing fixtures, Page Objects, API methods, and `string enum` constants. If a required Page Object action or locator is missing, add it to the appropriate Page Object without placing any `expect()` assertions inside `src/pages/`.
6. Return the path to the created spec file. Do not execute the test suite yourself.