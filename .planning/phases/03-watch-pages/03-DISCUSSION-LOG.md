# Phase 3: Watch & Pages - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-06-14
**Phase:** 03-watch-pages
**Areas discussed:** Work page filter, Page styling alignment, Contact (info vs form), About content & visual

---

## Area selection

| Option | Description | Selected |
|--------|-------------|----------|
| Work page filter | Route-based vs on-page chips vs hybrid | ✓ |
| Page styling alignment | Keep editorial vs restyle cinematic vs leave as-is | ✓ |
| Contact: info vs form | mailto info-only vs real form | ✓ |
| About content & visual | Keep/revise bio, headshot or not | ✓ |

**User's choice:** All four areas.
**Notes:** Surfaced that all five Phase 3 pages already exist from the `_four` fork; unpicked areas would have defaulted to keeping forked behavior. User chose to discuss everything.

---

## Work page filter

### Q: How should the Work page filter by category?
| Option | Description | Selected |
|--------|-------------|----------|
| On-page filter chips | Client-side chip row, no navigation | ✓ |
| Keep route-based only | Filtering via /work/[category] navigation | |
| Chips that navigate | Chips that route to /work/[category] | |

### Q: Where should filter state live / shareable?
| Option | Description | Selected |
|--------|-------------|----------|
| URL query param | ?category=slug, shareable/bookmarkable/back-button | ✓ |
| In-memory only | Resets on reload, not shareable | |

### Q: Counts + 'All' placement?
| Option | Description | Selected |
|--------|-------------|----------|
| All first, no counts | 'All' leftmost, PBS-first order, no counts | ✓ |
| All first, with counts | Same, with per-category counts | |

**User's choice:** Client-side chips, `?category=slug` URL param, 'All' first + PBS-first order, no counts.
**Notes:** Existing `/work/[category]` routes retained for deep links.

---

## Page styling alignment

### Q: How should About/Press/Contact look?
| Option | Description | Selected |
|--------|-------------|----------|
| Keep editorial, unify tokens | Keep editorial layout, unify to _seven tokens | |
| Restyle to cinematic | Rework to match home cinematic/YouTube look | ✓ |
| Leave fully as-is | Verify only, no styling change | |

### Q: Hero/header band per page?
| Option | Description | Selected |
|--------|-------------|----------|
| Title band, no imagery | Large cinematic title band, no background image | ✓ |
| Hero with imagery | Band with background still/headshot | |
| Just bigger type | Scale up type, no distinct band | |

### Q: Reading width for body content?
| Option | Description | Selected |
|--------|-------------|----------|
| Keep narrow reading column | Body stays ~max-w-2xl/3xl, band can go wide | ✓ |
| Go wide everywhere | Full max-w-7xl body | |

**User's choice:** Cinematic restyle; large title band, no imagery; narrow body reading column.

---

## Contact: info vs form

### Q: Add a form or keep info-only?
| Option | Description | Selected |
|--------|-------------|----------|
| Keep info-only | mailto/phone ContactBlock, no form | ✓ |
| Add a form (Formspree) | Real form to static-friendly endpoint | |
| Form posting to mailto | Form that opens email client | |

**User's choice:** Keep info-only ContactBlock under the cinematic band.

---

## About content & visual

### Q: Keep the forked bio?
| Option | Description | Selected |
|--------|-------------|----------|
| Keep verbatim | Reuse approved ~100-word first-person bio | ✓ |
| Revise it | Edit/replace the bio | |

### Q: Add a headshot?
| Option | Description | Selected |
|--------|-------------|----------|
| No headshot | Text-only About | ✓ |
| Add headshot | Provide portrait image | |

**User's choice:** Keep bio verbatim; no headshot.

---

## Claude's Discretion

- Chip component markup, interaction states, narrow-screen scroll behavior of the chip row.
- Cinematic title-band type scale, spacing, accent treatment within existing tokens.
- Client-side filter implementation approach (`$state` + `$derived` synced to `searchParams`).
- Filtered empty-state guard.

## Deferred Ideas

- Contact form with real backend (Formspree/Web3Forms).
- About headshot / per-page hero imagery.
- Catalog search (DISC-V2-01), featured/pinned work (DISC-V2-02), hover-preview autoplay (HOME-V2-01) — already v2.
- A11y/responsive hardening of chips + restyled pages is Phase 4 (build chips keyboard-friendly from the start).
