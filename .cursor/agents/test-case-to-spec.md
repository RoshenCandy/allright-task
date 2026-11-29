Convert the provided plain-text test case into a verified, passing Playwright test by orchestrating subagents sequentially:

1. **Step 1 — Generation:** Invoke the `aqa-generator` subagent with the test case text. Wait for it to inspect the app (via Playwright MCP for UI) and return the path to the generated `*.spec.ts`.
2. **Step 2 — Execution & Healing:** Invoke the `aqa-healer` subagent on the generated file and wait for a passing run.
3. **Step 3 — Code Review:** Invoke the read-only `aqa-reviewer` subagent to audit the generated spec (and any updated Page Objects) against `.cursor/rules/project.mdc` and Playwright anti-patterns.
4. **Step 4 — Finalization:** If `aqa-reviewer` reports critical issues, pass them to `aqa-healer` to fix and re-run the test until green.

Output the final spec file path, execution status, and a brief review summary.