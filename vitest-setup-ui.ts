// Vitest UI project setup — jsdom doesn't ship IntersectionObserver.
// Phase 4 TopNav (per D-13/D-14) attaches an IntersectionObserver inside a $effect
// that runs as soon as <TopNav /> mounts on the `/` route. Without this stub the
// `mount(TopNav, ...)` call in TopNav.test.ts crashes with
// `ReferenceError: IntersectionObserver is not defined`.
//
// Source: 04-RESEARCH.md §Common Pitfalls Pitfall 3 (Pattern B — shared setup file).
// Future phases that mount components observing scroll positions inherit this stub.
import { vi } from 'vitest';

class IntersectionObserverStub {
  observe = vi.fn();
  disconnect = vi.fn();
  unobserve = vi.fn();
  takeRecords = vi.fn(() => [] as IntersectionObserverEntry[]);
  root: Element | Document | null = null;
  rootMargin = '';
  thresholds: ReadonlyArray<number> = [];
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  constructor(_cb: IntersectionObserverCallback, _opts?: IntersectionObserverInit) {}
}

globalThis.IntersectionObserver =
  IntersectionObserverStub as unknown as typeof IntersectionObserver;

// Phase 4 D-01: register vitest-axe's toHaveNoViolations matcher for the ui project.
// axe proves STRUCTURE only — color-contrast does NOT run under jsdom (RESEARCH Pitfall 1);
// contrast is proven by the computed table in 04-A11Y-AUDIT.md + the --color-muted token.
import 'vitest-axe/extend-expect';

// TS augmentation: surface vitest-axe matchers on vitest's Assertion type so
// `expect(results).toHaveNoViolations()` type-checks under `pnpm check`.
// The project runs `globals: false`, so we augment the 'vitest' module specifically.
import type { AxeMatchers } from 'vitest-axe/matchers';
declare module 'vitest' {
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  interface Assertion<T = unknown> extends AxeMatchers {}
  interface AsymmetricMatchersContaining extends AxeMatchers {}
}
