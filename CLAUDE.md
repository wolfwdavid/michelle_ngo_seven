<!-- GSD:project-start source:PROJECT.md -->
## Project

**Michelle Ngo — Filmmaker Portfolio (michelle_ngo_seven)**

A new SvelteKit static website that replaces https://michellengo.net/ — the portfolio for filmmaker/director Michelle Ngo. The signature of this build is a **YouTube-style front page**: Michelle's work organized into horizontal, scrollable carousel rows grouped by category (PBS, Promos & Trailers, Branded Content, Documentary/Short, Reel, Personal/Tribute, Educational/Nonprofit, Other). It is hosted on GitHub Pages at the custom domain `michellengo.net`.

**Core Value:** The front page must present Michelle's body of work as an immediately browsable, cinematic, YouTube-style set of carousel rows — a visitor lands and can scan and play her films within seconds. If everything else fails, the carousel home must work.

### Constraints

- **Tech stack**: SvelteKit + Svelte 5 + Tailwind v4 + `adapter-static` — match `_four` so forked components/data work without rewrites.
- **Hosting**: GitHub Pages — fully static prerendered output; root base path for custom domain `michellengo.net`.
- **Content**: Reuse curated `videos.json`; do not rebuild the catalog from scratch in v1.
- **Compatibility**: Embeds are Vimeo + YouTube iframes — must lazy-load and not block carousel scroll/LCP.
<!-- GSD:project-end -->

<!-- GSD:stack-start source:STACK.md -->
## Technology Stack

Technology stack not yet documented. Will populate after codebase mapping or first phase.
<!-- GSD:stack-end -->

<!-- GSD:conventions-start source:CONVENTIONS.md -->
## Conventions

Conventions not yet established. Will populate as patterns emerge during development.
<!-- GSD:conventions-end -->

<!-- GSD:architecture-start source:ARCHITECTURE.md -->
## Architecture

Architecture not yet mapped. Follow existing patterns found in the codebase.
<!-- GSD:architecture-end -->

<!-- GSD:workflow-start source:GSD defaults -->
## GSD Workflow Enforcement

Before using Edit, Write, or other file-changing tools, start work through a GSD command so planning artifacts and execution context stay in sync.

Use these entry points:
- `/gsd:quick` for small fixes, doc updates, and ad-hoc tasks
- `/gsd:debug` for investigation and bug fixing
- `/gsd:execute-phase` for planned phase work

Do not make direct repo edits outside a GSD workflow unless the user explicitly asks to bypass it.
<!-- GSD:workflow-end -->



<!-- GSD:profile-start -->
## Developer Profile

> Profile not yet configured. Run `/gsd:profile-user` to generate your developer profile.
> This section is managed by `generate-claude-profile` -- do not edit manually.
<!-- GSD:profile-end -->
