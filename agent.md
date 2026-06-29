# Mumong Homepage Redesign Agent Notes

Updated: 2026-06-25

## Goal

This document explains the reference landing page effect provided in `pasted-text.txt` and turns it into an implementation guide for migrating `blog.mumong.cn` toward the same kind of homepage experience.

Current rule from the user: design and debug locally first. Do not publish online until the local version is visually verified.

## Reference Effect Summary

The reference is a 3D creator portfolio landing page for "Jack". It uses React, TypeScript, Tailwind CSS, Framer Motion, and Lucide React.

The visual language is:

- Dark theatrical canvas: `#0C0C0C`.
- Massive uppercase display typography using Kanit.
- Silver-blue gradient text for hero-scale headings.
- Centered 3D portrait/object imagery as the primary visual identity.
- Scroll-driven movement: horizontal marquees, character reveal, sticky card stacking.
- High contrast section rhythm: dark hero -> animated dark gallery -> dark about -> white services -> dark projects.
- Oversized rounded corners and pill buttons.
- Minimal navigation with uppercase labels.

The page succeeds because it feels like a motion portfolio, not a static blog. Its core memory point is the collision of huge typography, 3D imagery, and scroll-synchronized motion.

## Section Anatomy

### 1. Hero Section

Purpose: establish identity immediately.

Key mechanics:

- Full viewport height.
- Top nav with four spaced links.
- Huge single-line heading: `Hi, i'm jack`.
- Center portrait image absolutely layered over/under the heading area.
- Bottom-left identity sentence.
- Bottom-right gradient contact CTA.
- Mouse magnetic effect on the portrait.
- Fade-in sequence: nav, heading, copy, CTA, portrait.

Important implementation detail:

- The portrait is not a decorative side card. It is the first-screen signal.
- Heading uses viewport-based sizing (`14vw` to `17.5vw`) and `whitespace-nowrap`.
- The section depends on precise layering: text, portrait, bottom bar, and z-index must be deliberate.

### 2. Marquee Section

Purpose: create proof of visual work and motion energy.

Key mechanics:

- Two horizontal rows of image/GIF tiles.
- Rows move in opposite directions as the user scrolls.
- Each source image list is repeated three times to simulate infinite width.
- Scroll offset is computed from section position and `window.scrollY`.
- Tiles are fixed-format, rounded, and object-fit covered.

Important implementation detail:

- This is not just a carousel. It is a scroll-reactive texture band.
- Use `will-change: transform`.
- Use passive scroll listeners and `requestAnimationFrame` throttling if implemented without Framer Motion.

### 3. About Section

Purpose: slow the page down after the moving gallery.

Key mechanics:

- Full-height centered composition.
- Huge gradient `About me` heading.
- Four decorative 3D objects in the corners.
- Paragraph reveals character by character based on scroll progress.
- CTA below the text.

Important implementation detail:

- The corner 3D objects frame the text and create spatial depth.
- Character animation should be progressive and tied to scroll, not just a one-time fade.

### 4. Services Section

Purpose: convert visual energy into structured capability.

Key mechanics:

- White background, rounded top corners.
- Huge black `Services` heading.
- Five numbered service rows.
- Very large numbers on the left.
- Service name and description on the right.
- Thin separators and staggered reveal.

Important implementation detail:

- This section is intentionally calmer and more editorial.
- It creates contrast so the next dark project section feels dramatic again.

### 5. Projects Section

Purpose: show selected work as high-value cases.

Key mechanics:

- Dark background, rounded top corners, pulled upward with negative margin.
- Huge gradient `Project` heading.
- Three sticky project cards.
- Each card is sticky in an `85vh` container.
- Cards scale down slightly as later cards stack over them.
- Card has a large number, category, project name, ghost CTA, and asymmetric image grid.

Important implementation detail:

- The sticky stacking effect is the strongest structural interaction in the page.
- It should be preserved in the Mumong redesign, adapted to real projects/articles/workflows.

## Reusable Interaction Primitives

### FadeIn

Reference behavior:

- One-time viewport reveal.
- Supports delay, duration, x, y.
- Easing: `[0.25, 0.1, 0.25, 1]`.

Astro adaptation:

- Use CSS classes plus `IntersectionObserver`.
- Add data attributes such as `data-reveal`, `data-delay`, `data-x`, `data-y`.
- Avoid pulling in React only for reveal animations.

### Magnet

Reference behavior:

- Tracks mouse position relative to element center.
- If cursor is within a padded area, translate the element by distance divided by strength.
- Smooth transition on enter and leave.

Astro adaptation:

- Add `data-magnet`.
- Use pointer events in an inline/module script.
- Respect `prefers-reduced-motion`.
- Disable or reduce on touch devices.

### Scroll Marquee

Reference behavior:

- Calculates section-relative scroll progress.
- Row one moves right; row two moves left.

Astro adaptation:

- Use a component such as `MotionMarquee.astro`.
- Mark rows with `data-marquee-row="left|right"`.
- Use one scroll listener and batch DOM writes via `requestAnimationFrame`.

### Animated Text

Reference behavior:

- Wrap every character in a motion span.
- Opacity progresses from 0.2 to 1 based on scroll.

Astro adaptation:

- Server-render split characters where possible.
- Add a data target and drive opacity through CSS variables or inline style updates.
- Use sparingly because per-character spans can be expensive on mobile.

### Sticky Project Cards

Reference behavior:

- Each card has `position: sticky`.
- Each later card offsets downward.
- Scale is tied to scroll progress.

Astro adaptation:

- CSS sticky does the base behavior.
- JS only adjusts `--card-scale` based on viewport/card progress.
- Preserve stable card heights and image aspect ratios to avoid layout shifts.

## Current Mumong Site Mapping

Current project:

- Root: `/Users/mumong/.openclaw/workspace/projects/blog-huhu`
- Homepage route: `src/pages/index.astro`
- English homepage route: `src/pages/en/index.astro`
- Shared homepage component: `src/components/PortfolioHome.astro`
- Public portfolio assets: `public/portfolio/`
- Current local production URL: `http://127.0.0.1:4321/`
- Public URL: `https://blog.mumong.cn/`

Current homepage already has:

- Dark cinematic theme.
- Sticky nav.
- Full-screen hero.
- Large heading.
- Identity card.
- Metrics strip.
- About, works, articles, resume, contact sections.
- IntersectionObserver reveal animations.
- Pointer-follow card edge glow.

What is missing compared with the Jack reference:

- No central 3D/portrait visual as the first-screen anchor.
- No scroll-reactive horizontal visual marquee.
- About text is static; no character-by-character reveal.
- Services/capabilities are not presented in the bold numbered editorial style.
- Project cards are not sticky-stacked.
- Current visual system feels like a refined dark portfolio; the reference feels like a kinetic creator landing page.

## Recommended Migration Strategy

Recommended approach: build a local experimental homepage component first, then replace the current homepage only after visual verification.

Suggested files:

- `src/components/home/MumongKineticHome.astro`
- `src/components/home/HomeHero.astro`
- `src/components/home/HomeMarquee.astro`
- `src/components/home/HomeAbout.astro`
- `src/components/home/HomeCapabilities.astro`
- `src/components/home/HomeProjectsStack.astro`
- `src/scripts/kinetic-home.ts`
- `public/portfolio/kinetic/*`

Recommended route strategy:

1. Keep current `/` unchanged at first.
2. Add a local preview route such as `/lab/home/` or `/preview/home/`.
3. Build and inspect there.
4. Only swap `src/pages/index.astro` after the local preview is strong.

This protects the current working homepage and avoids accidental public changes.

## Mumong-Specific Content Adaptation

The Jack page is for a 3D creator. Mumong's page should not copy that identity literally.

Recommended adaptation:

- Jack `3D Creator` -> Mumong `AI Workflow Builder` / `Agent Workflow Lab`.
- 3D portrait -> stylized Mumong avatar or abstract AI-workflow object.
- Services -> capabilities:
  - Agent Workflow Design
  - AI Application Prototyping
  - Content Automation
  - Knowledge System Building
  - Cloud-native / AIOps Experiments
- Projects -> real proof:
  - Hermes PPT production workflow
  - AIOps Agent diagnosis workflow
  - Cloud-native observability foundation
  - Personal blog/resume system
- Marquee images -> workflow screenshots, generated interface stills, report cards, terminal/agent traces, article covers.

Potential hero copy directions:

- `Hi, i'm mumong` for direct reference fidelity.
- `I build agent workflows` for clearer professional positioning.
- `把复杂问题变成可执行的 AI 工作流` for current Chinese identity continuity.

## Visual Rules For The New Homepage

Use these constraints to preserve the reference feeling:

- Keep the first viewport simple: nav, concise identity headline, central visual, short copy, one CTA.
- Avoid nested cards in the hero.
- Use real or generated bitmap/3D visual assets; do not rely on SVG decoration alone.
- Use display type on desktop, but avoid poster-scale text that blocks the image. Mobile should prioritize readable line breaks and safe spacing.
- Use section rhythm: dark -> kinetic visual band -> dark intro -> light capability block -> dark project stack.
- Use rounded section transitions, but keep repeated item cards at controlled radii.
- Keep all fixed-format image tiles stable with aspect ratios.
- Respect `prefers-reduced-motion`.
- Avoid Google Font blocking in production. Self-host Kanit or choose a local-safe fallback strategy.

## Current Experimental Direction

The local experiment now intentionally adapts the reference instead of copying it exactly.

- Route: `/lab/home/`
- Component: `src/components/home/MumongKineticHome.astro`
- Hero copy: `Hi, i'm mumong`
- Default language: English, with a local Chinese/English switch using `data-lang-switch`.
- Language preference is stored in `localStorage` as `mumong-home-lang`.
- Background: dark canvas with a React Bits inspired OGL particle field as the main atmosphere. The earlier shallow radial light wash, grid, and diagonal line decoration have been removed so the particle motion carries the background.
- Desktop hero: large identity type on the left, abstract workflow portrait offset to the right, supporting chips and panels around the visual.
- Mobile hero: title, subtitle, visual, and bottom copy are in normal flow to avoid overlap and clipping. The nav language switch remains visible.

This direction keeps the motion vocabulary from the reference: reveal, magnet, scroll marquee, character text reveal, and sticky cards. The visual tone is quieter and more personal-brand oriented.

### Current Local Case Assets

Real project screenshots are stored under `public/portfolio/cases/`.

- `aiops-diagnosis-report.png`: AIOps diagnosis/report UI with repair approval.
- `aiops-prometheus-session.png`: AIOps session evidence and Prometheus query result.
- `aiops-agent-flow.png`: AIOps agent workflow architecture diagram.
- `observability-grafana-pod.png`: Grafana / DeepFlow K8s Pod dashboard.
- `observability-kubectl-pods.png`: Kubernetes pod status terminal output.
- `hermes-ppt-workflow-stages.png`: Hermes HTML PPT workflow stages slide.
- `hermes-quality-gate.png`: Hermes one-shot generator vs quality gate comparison slide.
- `hermes-agent-task-board.png`: Hermes multi-agent task board.
- `../avatar-mumong.png`: Mumong portrait used by the hero visual.

Current usage:

- The scroll marquee uses both AIOps and observability screenshots as kinetic proof tiles.
- `AIOps Agent` project card uses the three AIOps assets.
- `Observability Base` project card uses the two observability assets plus the existing observability placeholder visual.
- `Hermes PPT Automation` project card uses the three Hermes workflow assets.
- The hero visual uses `avatar-mumong.png` instead of the earlier abstract placeholder portrait.

### Current About Metrics

The About section no longer uses decorative corner images. It now uses four proof cards based on the existing public homepage metric strip.

- `450` / `Agent 运行` / `Agent runs`
- `20 亿+` / `Token` and `2B+` / `tokens`
- `3` / `工作流` / `workflows`
- `10+` / `笔记` / `notes`

Implementation notes:

- Data source in the experiment: `aboutStats` in `src/components/home/MumongKineticHome.astro`.
- The cards use `data-reveal` for progressive entrance.
- The cards use `data-edge-card` for pointer-follow edge glow, adapted from the current homepage card interaction.
- Desktop and tablet layout: four cards float around the About headline.
- Small mobile layout: the cards become a 2-column grid below the About copy to avoid covering text.

### Current Contact Behavior

The experiment uses a quick contact panel instead of relying only on the bottom Contact section.

- Triggered by: top navigation `Contact`, hero `Contact Me` / `联系合作`, and project CTA links that previously pointed to `#contact`.
- Panel links: Email, GitHub, LinkedIn, Domain.
- The panel can be closed by the close button, backdrop, or Escape.
- It includes a secondary link to scroll to the full Contact section for users who want the complete page context.
- The bottom Contact section remains as a visible fallback and full-page anchor.

### Current Navigation Behavior

The experiment uses a fixed frosted-glass navigation bar.

- Desktop and mobile both use `position: fixed`.
- The nav stays at the top during scroll instead of becoming part of the page flow.
- The bar uses a transparent dark glass background with blur, border, and inner highlight.
- Mobile keeps the same fixed glass container while hiding the full nav links to preserve space.

### Current ShapeBlur Card Edge Effect

The experiment includes a React Bits inspired ShapeBlur effect adapted as an Astro-native Three.js component.

- Component: `src/components/home/ShapeBlur.astro`
- Source behavior: rounded rectangle / shape shader that follows the pointer with a blurred border highlight.
- Mounted on: About metric cards, sticky project cards, and the quick Contact panel card.
- Activation: lazy initialization on first hover or focus within the card, so not every card creates a WebGL renderer at page load.
- Reduced motion: skips WebGL initialization when `prefers-reduced-motion: reduce` is active.
- Visual intent: liquid border highlight plus a pointer-follow masked border. The effect is intentionally stronger on hover/focus so clickable cards read as interactive without covering content or screenshots.

### Current Particles Background

The local experiment now uses a React Bits inspired Particles background adapted as an Astro-native OGL component.

- Component: `src/components/home/ParticlesBackground.astro`
- Mounted in: `src/components/home/MumongKineticHome.astro`
- Dependency: `ogl`
- Layering: `.kinetic-particles-bg` is fixed full-viewport at `z-index: 1`; `main` is relative at `z-index: 2`; `.kinetic-nav` stays above at `z-index: 80`.
- Reduced motion: the component skips WebGL initialization when `prefers-reduced-motion: reduce` is active.
- Current visual intent: larger cyan, warm white, gold, and blue-gray particles with stronger movement and pointer drift. This replaces the flatter atmospheric light layers and gives the homepage a more alive technical texture.

Important implementation notes:

- Keep the background mounted behind content only. Do not use broad child selectors such as `.kinetic-home > *` for positioning, because they can accidentally put the fixed canvas back into normal document flow.
- The current Particles script is bundled with the route and adds an OGL chunk. This is acceptable for local design testing; before production, decide whether to lazy-load it, reduce it, or keep it as the signature background effect.
- `ogl` is included in `vite.optimizeDeps.include` so the local dev server pre-bundles it reliably. Without this, the background script can import a missing `/node_modules/.vite/deps/ogl.js` file and fail silently in preview.
- Verify canvas rendering visually on desktop and mobile because WebGL failures can leave a flat background without obvious build errors.

### Current Local Cache Rules

The experimental `/lab/` route should not be served from the navigation service worker cache.

- `public/sw.js` bypasses HTML cache for `/lab/`.
- `src/layouts/Layout.astro` skips/register-unregisters service workers on local preview hosts and `/lab/` routes.
- This prevents old built CSS/JS from being mixed into the local Astro dev server while designing the homepage.

## Technical Risks

### Remote Assets

The reference uses many external GIFs and image URLs. Do not depend on them for the real site.

For Mumong:

- Download or generate local assets.
- Store them under `public/portfolio/kinetic/`.
- Optimize to WebP/AVIF where possible.
- Use lazy loading below the fold.

### Motion Performance

High-motion pages can become heavy.

Rules:

- Animate transforms and opacity only.
- Avoid animating layout properties.
- Use one scroll manager for marquees/card scaling/text reveal.
- Gate effects behind `prefers-reduced-motion`.
- Test mobile and desktop with screenshots.

### Astro vs React

The reference is React + Framer Motion. The current project is Astro.

Default adaptation:

- Use Astro components for markup.
- Use CSS and small TypeScript scripts for interactions.
- Add React/Framer Motion only if a specific effect is too costly to reproduce.

This keeps the site static, fast, and easier to deploy through the existing nginx container.

## Local Verification Checklist

Before any online deployment:

1. `npm run build`
2. Preview locally with a route such as `http://127.0.0.1:4325/lab/home/` or Astro dev server.
3. Verify desktop screenshot.
4. Verify mobile screenshot.
5. Check no text overflow in the huge heading.
6. Check central visual loads and is not cropped badly.
7. Check marquee moves smoothly and does not cause horizontal page scroll.
8. Check sticky cards stack correctly.
9. Check `prefers-reduced-motion` path is acceptable.
10. Only after the user approves, rebuild/restart the production container.
11. Then verify `https://blog.mumong.cn/`.

## Implementation Milestones

### Milestone 1: Design Spike

- Add local preview route.
- Build static hero, section rhythm, typography, and colors.
- Use placeholder local assets.
- No deployment.

### Milestone 2: Motion Layer

- Add reveal, magnet, marquee, animated text, and sticky stack.
- Tune performance.
- Verify mobile.

### Milestone 3: Real Content

- Replace Jack-style labels with Mumong content.
- Add real project screenshots/covers.
- Add bilingual copy.

### Milestone 4: Swap Homepage

- Replace current `PortfolioHome.astro` or route `/` to the new component.
- Build.
- Rebuild local production container.
- Verify local `127.0.0.1:4321`.
- Only then consider public verification.

## Agent Behavior Rules

When working on this homepage:

- Do not publish or restart the public-facing production container unless the user explicitly approves.
- Prefer adding a preview route before replacing `/`.
- Keep current `PortfolioHome.astro` intact during early exploration.
- Validate visible output, not just source code.
- Use local assets rather than hotlinking reference assets.
- Preserve Chinese and English homepage behavior deliberately; do not improve one while breaking the other.
- Document any new motion primitive and where it is used.
