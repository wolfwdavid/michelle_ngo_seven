// Phase 4 D-01: surface vitest-axe's matchers on Vitest's Assertion type for
// `pnpm check` (svelte-check). Runtime registration lives in ./vitest-setup-ui.ts
// (`import 'vitest-axe/extend-expect'`), but that root file is NOT in
// svelte-check's include globs (.svelte-kit/tsconfig.json only includes src/**,
// test/**, tests/**, vite.config.ts). Without the augmentation inside an included
// path, svelte-check reports "Property 'toHaveNoViolations' does not exist on type
// 'Assertion<AxeResults>'" for every axe assertion (RESEARCH Pitfall 5).
//
// IMPORTANT (verified against tsc + svelte-check + the vitest/vitest-axe d.ts):
// vitest declares `interface Assertion<T = any> extends ... Matchers<T>`, so the
// matcher must be added to vitest's re-exported `Matchers<T>` interface — it then
// flows into every `expect(...).toHaveNoViolations()` chain. The `T = any` default
// mirrors vitest's exactly (any other default triggers TS2428).
//
// Do NOT `import 'vitest-axe/extend-expect'` here: that module ships a
// `declare module "vitest" { interface Assertion extends AxeMatchers }` with ZERO
// type parameters, which conflicts with vitest's `Assertion<T = any>` and triggers
// TS2428 ("All declarations of 'Assertion' must have identical type parameters"),
// poisoning the whole merge. Runtime registration already lives in
// ./vitest-setup-ui.ts; this file only needs the type-level `Matchers<T>` augment.
import type { AxeMatchers } from 'vitest-axe/matchers';

declare module 'vitest' {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any, @typescript-eslint/no-empty-object-type
  interface Matchers<T = any> extends AxeMatchers {}
}

export {};
