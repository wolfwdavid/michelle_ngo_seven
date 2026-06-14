---
phase: 02-carousel-home
plan: 02
type: execute
wave: 1
depends_on: ["02-01"]
files_modified:
  - src/routes/+page.ts
autonomous: true
requirements: [CONT-02, HOME-01]
must_haves:
  truths:
    - "The home loader returns rows grouped by category, PBS American Portrait pinned at index 0"
    - "Categories after PBS follow getCategoriesInDisplayOrder() (count-desc, ties-alpha)"
    - "Within each row, featured videos sort first, then by published date descending"
    - "Categories with zero videos produce no row"
  artifacts:
    - path: "src/routes/+page.ts"
      provides: "Grouped { category, videos }[] home loader (CONT-02)"
      contains: "getCategoriesInDisplayOrder"
  key_links:
    - from: "src/routes/+page.ts"
      to: "$lib/data getByCategory / getCategoriesInDisplayOrder"
      via: "import + map"
      pattern: "getByCategory\\("
---

<objective>
Rewrite the home route loader (`src/routes/+page.ts`) from the inherited "featured-only flat list" into a grouped `{ category, videos }[]` array: PBS American Portrait pinned first, remaining categories in count-desc/ties-alpha order, each row sorted featured-first then published-desc, empty rows dropped. This satisfies CONT-02 (category grouping feeds the home rows) and the data half of HOME-01.

Purpose: Provide the carousel page its ordered, grouped data with no new data-layer helper — pure composition of existing `getCategoriesInDisplayOrder()` + `getByCategory()`.
Output: rewritten `src/routes/+page.ts` exporting `load` returning `{ rows }` and a `HomeRow` type; turns the Wave 0 loader tests GREEN.
</objective>

<execution_context>
@~/.claude/get-shit-done/workflows/execute-plan.md
@~/.claude/get-shit-done/templates/summary.md
</execution_context>

<context>
@.planning/PROJECT.md
@.planning/ROADMAP.md
@.planning/STATE.md
@.planning/phases/02-carousel-home/02-UI-SPEC.md
@.planning/phases/02-carousel-home/02-RESEARCH.md

<interfaces>
<!-- src/lib/data/index.ts exports the loader consumes -->
```typescript
export type { Video } from './schema';      // { id, title, category, published: string, featured: boolean, ... }
export type { Category } from './categories';
export { getByCategory, getCategoriesInDisplayOrder } from './videos';
// getByCategory(category: Category): readonly Video[]
// getCategoriesInDisplayOrder(): readonly Category[]   (count-desc, ties-alpha)
```
NOTE: both functions return `readonly` arrays — spread with `[...]` before `.toSorted`.
</interfaces>

@src/routes/+page.ts
@src/routes/watch/[id]/+page.ts
@src/lib/data/index.ts
</context>

<tasks>

<task type="auto" tdd="true">
  <name>Task 1: Rewrite +page.ts to return ordered grouped rows</name>
  <files>src/routes/+page.ts</files>
  <read_first>
    - src/routes/+page.ts (current featured-only loader being replaced)
    - src/routes/watch/[id]/+page.ts (the canonical featured-first + published-desc `.toSorted` idiom to mirror)
    - src/lib/data/index.ts (exact export names: getByCategory, getCategoriesInDisplayOrder, Category, Video)
    - .planning/phases/02-carousel-home/02-RESEARCH.md Pattern 1 (the exact loader code) + 02-UI-SPEC.md §Row ordering (UI-02 PBS pin, UI-03 within-row sort, Empty rows)
    - src/routes/+page.test.ts (the Wave 0 tests this rewrite must turn green — read the assertions to match the `{ rows }` shape and `HomeRow` type exactly)
  </read_first>
  <behavior>
    - load() returns `{ rows: HomeRow[] }` where `HomeRow = { category: Category; videos: Video[] }`.
    - rows[0].category === 'PBS American Portrait' (UI-02 pin), even though it already sorts first by count.
    - rows.map(r => r.category) === ['PBS American Portrait', ...getCategoriesInDisplayOrder().filter(c => c !== 'PBS American Portrait')] filtered to non-empty.
    - Each row's videos: all featured ones precede all non-featured; non-featured ordered by published descending.
    - Any category whose getByCategory() is empty is dropped (no bare row).
  </behavior>
  <action>
    Replace the entire contents of `src/routes/+page.ts` with the grouped loader from 02-RESEARCH.md Pattern 1, verbatim in shape:
    ```typescript
    import type { PageLoad } from './$types';
    import {
      getByCategory,
      getCategoriesInDisplayOrder,
      type Category,
      type Video,
    } from '$lib/data';

    const PBS: Category = 'PBS American Portrait';

    export type HomeRow = { category: Category; videos: Video[] };

    export const load: PageLoad = () => {
      const ordered = getCategoriesInDisplayOrder();
      const pinned: Category[] = [PBS, ...ordered.filter((c) => c !== PBS)];

      const rows: HomeRow[] = pinned
        .map((category) => ({
          category,
          videos: [...getByCategory(category)].toSorted((a, b) => {
            if (a.featured !== b.featured) return a.featured ? -1 : 1;
            return b.published.localeCompare(a.published);
          }),
        }))
        .filter((row) => row.videos.length > 0);

      return { rows };
    };
    ```
    Key correctness points: spread `[...getByCategory(category)]` because it returns a `readonly` array (`.toSorted` needs a mutable-typed array OR works on readonly — spread to be safe and match research). Export `HomeRow` so `+page.svelte` (Plan 04) can type its `{#each}`. Do NOT add a new data-layer helper. Do NOT mount or touch any component.
  </action>
  <verify>
    <automated>pnpm test:data</automated>
  </verify>
  <acceptance_criteria>
    - `grep -q "getCategoriesInDisplayOrder" src/routes/+page.ts` and `grep -q "getByCategory" src/routes/+page.ts`.
    - `grep -q "export type HomeRow" src/routes/+page.ts`.
    - `grep -q "filter((row) => row.videos.length > 0)" src/routes/+page.ts` (empty-row drop).
    - `grep -q "a.featured ? -1 : 1" src/routes/+page.ts` (featured-first sort).
    - `pnpm test:data` exits 0 (all `src/routes/+page.test.ts` assertions pass — PBS-first, count-desc order, within-row sort, empty-row drop, PBS count 18).
    - `pnpm check` exits 0 (no type error on the loader or its exported `HomeRow`).
  </acceptance_criteria>
  <done>+page.ts returns the grouped PBS-first rows; `pnpm test:data` is fully green; `pnpm check` clean.</done>
</task>

</tasks>

<verification>
- `pnpm test:data` exits 0 (loader contract green).
- `pnpm check` exits 0 (svelte-check clean for the loader).
- No component files modified by this plan (file ownership: only `src/routes/+page.ts`).
</verification>

<success_criteria>
- `src/routes/+page.ts` returns `{ rows: HomeRow[] }` PBS-first, grouped, sorted, empty-dropped.
- All Wave 0 loader assertions pass.
</success_criteria>

<output>
After completion, create `.planning/phases/02-carousel-home/02-02-SUMMARY.md`
</output>
