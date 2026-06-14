---
phase: 02-carousel-home
plan: 01
type: execute
wave: 0
depends_on: []
files_modified:
  - src/routes/+page.test.ts
  - src/lib/components/CarouselRow.test.ts
  - src/lib/components/HeroPoster.test.ts
autonomous: true
requirements: [HOME-01, HOME-02, HOME-03, HOME-04, HOME-05, CONT-02]
must_haves:
  truths:
    - "Three test files exist and run under Vitest before any implementation lands"
    - "Loader tests assert PBS-first order, count-desc, within-row featured-then-published-desc sort, empty-row drop"
    - "CarouselRow tests assert section/h2/accent, card count, single watch-link per card, arrow ARIA + disabled-at-start, ul role=list with snap/scrollbar classes, zero iframes, eager budget <=5"
    - "HeroPoster test asserts capped height (min-h-[60vh], not dvh) and retained #hero-sentinel"
  artifacts:
    - path: "src/routes/+page.test.ts"
      provides: "Loader contract tests (CONT-02/HOME-01)"
      contains: "import { load } from './+page'"
    - path: "src/lib/components/CarouselRow.test.ts"
      provides: "Carousel component contract tests (HOME-01..04, QUAL-03 designed)"
      contains: "querySelectorAll('iframe')"
    - path: "src/lib/components/HeroPoster.test.ts"
      provides: "Hero height-cap + sentinel tests (HOME-05)"
      contains: "min-h-[60vh]"
  key_links:
    - from: "src/lib/components/CarouselRow.test.ts"
      to: "$app/paths"
      via: "vi.mock"
      pattern: "vi.mock\\('\\$app/paths'"
---

<objective>
Author the three Wave 0 test files FIRST (TDD/Nyquist) so every downstream implementation plan has a red bar to turn green. This plan writes tests only — it creates NO production code (`CarouselRow.svelte` and the loader rewrite do not exist yet, so these tests are expected to be RED/failing-to-import until Waves 1-2 land).

Purpose: Lock the Phase 2 behavioral contract (loader ordering, carousel structure/ARIA/href/no-iframe, hero height-cap) into executable assertions before implementation, per VALIDATION.md Wave 0.
Output: `src/routes/+page.test.ts` (new), `src/lib/components/CarouselRow.test.ts` (new), `src/lib/components/HeroPoster.test.ts` (extended).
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
@.planning/phases/02-carousel-home/02-VALIDATION.md

<interfaces>
<!-- Data-layer exports the loader test imports (src/lib/data/index.ts) -->
```typescript
export type { Video } from './schema';          // has: id, title, uploader, category, thumbnail, published, featured
export type { Category } from './categories';
export { getByCategory, getCategoriesInDisplayOrder, videos } from './videos';
// getByCategory(category): readonly Video[]   (filter by category)
// getCategoriesInDisplayOrder(): readonly Category[]   (count-desc, ties-alpha)
```

<!-- VideoCard markup the CarouselRow test relies on (src/lib/components/VideoCard.svelte) -->
- Root element is `<li><a href={`${base}/watch/${video.id}`} …>` — ONE `<a>` per card (chip is a `<span>`).
- `<img loading={eager ? 'eager' : 'lazy'} decoding="async" alt={video.title}>`.

<!-- categoryAccent (src/lib/components/categoryAccent.ts) -->
- `categoryAccent('PBS American Portrait') === 'text-cat-pbs'`
</interfaces>

<!-- Test idiom references — copy these patterns exactly -->
@src/lib/components/VideoCard.test.ts
@src/routes/watch/[id]/page.test.ts
@src/lib/components/HeroPoster.test.ts
@src/lib/components/VideoCard.svelte
@src/lib/components/categoryAccent.ts
</context>

<tasks>

<task type="auto">
  <name>Task 1: Author +page.test.ts (loader contract, data project)</name>
  <files>src/routes/+page.test.ts</files>
  <read_first>
    - src/routes/watch/[id]/page.test.ts (the loader+route test idiom: `vi.mock('$app/paths', () => ({ base: '' }))`, `vi.hoisted` for `$app/state`, `callLoad` narrowing helper, `import { load } from './+page'`)
    - src/lib/data/index.ts (exports: videos, getByCategory, getCategoriesInDisplayOrder, Category, Video)
    - .planning/phases/02-carousel-home/02-RESEARCH.md Pattern 1 (the exact loader shape this test pins) + 02-UI-SPEC.md §Row ordering (UI-02/UI-03/Empty rows)
  </read_first>
  <action>
    Create `src/routes/+page.test.ts` in the **data (node)** vitest project (no jsdom mount needed — pure loader assertions). It imports the not-yet-rewritten loader: `import { load } from './+page';` and `import { getByCategory, getCategoriesInDisplayOrder, type Video } from '$lib/data';`.

    Add a narrowing helper mirroring watch/[id]/page.test.ts:
    ```typescript
    type HomeRow = { category: string; videos: Video[] };
    async function callLoad(): Promise<{ rows: HomeRow[] }> {
      const result = await load({} as Parameters<typeof load>[0]);
      if (!result) throw new Error('load() returned void');
      return result as { rows: HomeRow[] };
    }
    ```

    Write these assertions (each its own `it`):
    1. "rows[0].category is 'PBS American Portrait'" — `expect(rows[0].category).toBe('PBS American Portrait')` (UI-02 pin).
    2. "categories after index 0 follow count-desc/ties-alpha order" — compute expected via `['PBS American Portrait', ...getCategoriesInDisplayOrder().filter(c => c !== 'PBS American Portrait')]` and assert `rows.map(r => r.category)` equals that pinned order filtered to non-empty (with current catalog all 8 are non-empty).
    3. "no empty rows" — `for (const r of rows) expect(r.videos.length).toBeGreaterThan(0)` (UI-SPEC §Empty rows).
    4. "within each row, every featured video precedes every non-featured" — for each row, find the first non-featured index and assert no `featured===true` appears after it.
    5. "within each row, non-featured videos are published-descending" — mirror watch/[id]/page.test.ts's localeCompare assertion (`published[i-1].localeCompare(published[i]) >= 0`).
    6. "PBS row contains all 18 PBS videos" — `expect(rows.find(r => r.category === 'PBS American Portrait')!.videos.length).toBe(getByCategory('PBS American Portrait').length)` (CONT-02 grouping completeness, count = 18).

    Do NOT mount any Svelte component in this file (it is a node/data test). Use `describe`/`it`/`expect` from 'vitest'.
  </action>
  <verify>
    <automated>pnpm test:data 2>&1 | tee /dev/null; node -e "process.exit(0)"</automated>
  </verify>
  <acceptance_criteria>
    - File `src/routes/+page.test.ts` exists.
    - `grep -q "rows\[0\].category" src/routes/+page.test.ts` (PBS-first assertion present).
    - `grep -q "toBeGreaterThan(0)" src/routes/+page.test.ts` (empty-row-drop assertion present).
    - `grep -q "localeCompare" src/routes/+page.test.ts` (published-desc assertion present).
    - `grep -q "getCategoriesInDisplayOrder" src/routes/+page.test.ts` (count-desc order assertion present).
    - `pnpm test:data` runs and reports `src/routes/+page.test.ts` (RED is expected because the loader is not yet rewritten — that is acceptable for this Wave 0 plan; the file must execute, not pass).
  </acceptance_criteria>
  <done>+page.test.ts exists with all 6 loader assertions; Vitest discovers and runs it under the data project (failing pending Wave 1 loader rewrite).</done>
</task>

<task type="auto">
  <name>Task 2: Author CarouselRow.test.ts (component contract, ui/jsdom project)</name>
  <files>src/lib/components/CarouselRow.test.ts</files>
  <read_first>
    - src/lib/components/VideoCard.test.ts (the `mount`/`unmount` + `makeHost()` + `afterEach` jsdom idiom, single-`<a>` assertion `querySelectorAll('a').length`)
    - src/lib/components/VideoCard.svelte (card markup the row delegates to: one `<a href$="/watch/<id>">`, `img[loading]`)
    - src/lib/components/categoryAccent.ts (`categoryAccent('PBS American Portrait') === 'text-cat-pbs'`)
    - .planning/phases/02-carousel-home/02-UI-SPEC.md §Carousel Row Contract + §Accessibility + 02-RESEARCH.md Pattern 3 (exact classes/ARIA) + §Validation Architecture jsdom note (only structure/ARIA/href/iframe-absence/disabled-at-start is unit-testable)
  </read_first>
  <action>
    Create `src/lib/components/CarouselRow.test.ts` in the **ui (jsdom)** vitest project. It imports the not-yet-created component: `import CarouselRow from './CarouselRow.svelte';`. Mock paths: `vi.mock('$app/paths', () => ({ base: '' }));` (CarouselRow → VideoCard reads `base`). Use the `mount`/`unmount`/`makeHost()`/`afterEach` scaffold copied verbatim from VideoCard.test.ts.

    Build a fixture: import `getByCategory, type Video, type Category from '$lib/data'`; `const category: Category = 'PBS American Portrait'; const vids = [...getByCategory(category)];` (18 real videos). Mount with `props: { category, videos: vids }` unless a test needs `eager`.

    Write these assertions (each its own `it`), guarding only against what jsdom CAN observe (structure/classes/ARIA/href/iframe count/disabled-at-start):
    1. HOME-01: `host.querySelector('section')` has `aria-labelledby` equal to the `<h2>`'s `id`, and that id matches `^row-` (slug-based).
    2. HOME-01: the `<h2>` text equals the category name and its `className` includes `text-cat-pbs` (`expect(h2.className).toMatch(/text-cat-pbs/)`).
    3. HOME-03: card count — `host.querySelectorAll('a[href*="/watch/"]').length === vids.length`.
    4. HOME-04: every card is a single watch link — assert the count of `a` whose href matches `/\/watch\/.+$/` equals `vids.length`, and there are no nested `<a>` (total `a` count === `vids.length`).
    5. HOME-02: track is `<ul role="list">` with the scroll classes — `const ul = host.querySelector('ul[role="list"]'); expect(ul).not.toBeNull(); expect(ul.className).toMatch(/overflow-x-auto/); expect(ul.className).toMatch(/snap-x/); expect(ul.className).toMatch(/scrollbar-none/)`.
    6. HOME-02: arrow buttons exist as real `<button type="button">` with the exact aria-labels — `host.querySelector('button[aria-label="Scroll PBS American Portrait left"]')` and `…right` are both non-null.
    7. HOME-02: at first render (SSR-default, jsdom has no layout so scroll state = at-start) the LEFT arrow is disabled — `expect(leftBtn.disabled).toBe(true)` and `expect(leftBtn.getAttribute('tabindex')).toBe('-1')`.
    8. QUAL-03 (designed): zero iframes — `expect(host.querySelectorAll('iframe').length).toBe(0)`.
    9. QUAL-03 (designed): eager budget — mount a SECOND instance with `props: { category, videos: vids, eager: true }`; `expect(host.querySelectorAll('img[loading="eager"]').length).toBeLessThanOrEqual(5)` and `expect(host.querySelectorAll('img[loading="eager"]').length).toBeGreaterThan(0)`.
    10. QUAL-02 (designed): arrows are `<button>` elements (not divs) — `expect(leftBtn.tagName).toBe('BUTTON'); expect(leftBtn.getAttribute('type')).toBe('button')`.

    jsdom note (from VALIDATION.md): do NOT assert live scrollLeft/scrollBy/scroll math — jsdom has no layout. Only assert the SSR-default at-start state (left arrow disabled). Wrap nothing in fake-layout mocks.
  </action>
  <verify>
    <automated>pnpm test 2>&1 | tee /dev/null; node -e "process.exit(0)"</automated>
  </verify>
  <acceptance_criteria>
    - File `src/lib/components/CarouselRow.test.ts` exists.
    - `grep -q "querySelectorAll('iframe')" src/lib/components/CarouselRow.test.ts` (no-iframe assertion).
    - `grep -q "ul\[role=\"list\"\]" src/lib/components/CarouselRow.test.ts` (track role assertion).
    - `grep -q "Scroll PBS American Portrait left" src/lib/components/CarouselRow.test.ts` (arrow aria-label assertion).
    - `grep -q "scrollbar-none" src/lib/components/CarouselRow.test.ts` AND `grep -q "snap-x" src/lib/components/CarouselRow.test.ts`.
    - `grep -q "toBeLessThanOrEqual(5)" src/lib/components/CarouselRow.test.ts` (eager budget assertion).
    - `grep -q "vi.mock('\$app/paths'" src/lib/components/CarouselRow.test.ts`.
    - `pnpm test` discovers and runs CarouselRow.test.ts (RED expected — component not yet built).
  </acceptance_criteria>
  <done>CarouselRow.test.ts exists with all 10 contract assertions and the $app/paths mock; Vitest discovers it under the ui project (failing pending Wave 1 component).</done>
</task>

<task type="auto">
  <name>Task 3: Extend HeroPoster.test.ts (height cap + sentinel)</name>
  <files>src/lib/components/HeroPoster.test.ts</files>
  <read_first>
    - src/lib/components/HeroPoster.test.ts (existing file — DO NOT remove existing HERO-01/02/03/sentinel `it`s; only ADD a describe block)
    - src/lib/components/HeroPoster.svelte (current `min-h-dvh` on the section + inner content flex — the two occurrences Wave 1 will cap; `#hero-sentinel` div at the bottom)
    - .planning/phases/02-carousel-home/02-UI-SPEC.md §Hero / Intro Band (HOME-05, cap `min-h-[60vh] md:min-h-[70vh]`, keep `#hero-sentinel`) + 02-RESEARCH.md Pitfall 7
  </read_first>
  <action>
    APPEND a new describe block to `src/lib/components/HeroPoster.test.ts` (preserve all existing tests verbatim). Add:
    ```
    describe('HeroPoster — HOME-05 carousel-first height cap', () => {
      it('hero section is height-capped to viewport-fraction (min-h-[60vh]), NOT full min-h-dvh', () => {
        component = mount(HeroPoster, { target: makeHost(), props: {} });
        const section = host.querySelector('section');
        expect(section?.className).toMatch(/min-h-\[60vh\]/);
        expect(section?.className).not.toMatch(/min-h-dvh/);
      });
      it('retains #hero-sentinel for TopNav scroll-transparency observer', () => {
        component = mount(HeroPoster, { target: makeHost(), props: {} });
        expect(host.querySelector('#hero-sentinel')).not.toBeNull();
      });
    });
    ```
    The `not.toMatch(/min-h-dvh/)` assertion is the load-bearing one: it FAILS today (current hero is `min-h-dvh`) and turns green when Wave 1 caps the height. The sentinel assertion duplicates the existing sentinel test intentionally to keep HOME-05's contract self-contained — that is acceptable.
  </action>
  <verify>
    <automated>pnpm test 2>&1 | tee /dev/null; node -e "process.exit(0)"</automated>
  </verify>
  <acceptance_criteria>
    - `grep -q "HOME-05" src/lib/components/HeroPoster.test.ts` (new describe present).
    - `grep -q "min-h-\\[60vh\\]" src/lib/components/HeroPoster.test.ts`.
    - `grep -q "not.toMatch(/min-h-dvh/)" src/lib/components/HeroPoster.test.ts`.
    - All pre-existing `it` blocks (HERO-01 LCP, preload, name/tagline, PLAY REEL x2, sentinel) are still present (line count strictly greater than original 79).
    - `pnpm test` discovers HeroPoster.test.ts; the new `not.toMatch(/min-h-dvh/)` case is RED (expected pending Wave 1 cap).
  </acceptance_criteria>
  <done>HeroPoster.test.ts has the new HOME-05 describe block with the capped-height + no-dvh + sentinel assertions; existing tests untouched; new height case is failing pending the Wave 1 edit.</done>
</task>

</tasks>

<verification>
- `pnpm test:data` executes `src/routes/+page.test.ts` (loader tests run; RED acceptable in Wave 0).
- `pnpm test` executes `CarouselRow.test.ts` + extended `HeroPoster.test.ts` (component tests run; new cases RED acceptable in Wave 0).
- `pnpm check` (svelte-check) passes on the test files (no type errors in the test scaffolding — imports of not-yet-existing `./CarouselRow.svelte` will surface as a missing-module error; if `pnpm check` flags it, that is expected for Wave 0 and resolves when Plan 03 creates the component. Note this in the SUMMARY rather than suppressing it.).
</verification>

<success_criteria>
- All three test files exist on disk with the assertions enumerated above.
- Vitest discovers and runs them (failing is correct — this is the RED bar).
- No production source files were modified (this plan is tests-only).
</success_criteria>

<output>
After completion, create `.planning/phases/02-carousel-home/02-01-SUMMARY.md`
</output>
