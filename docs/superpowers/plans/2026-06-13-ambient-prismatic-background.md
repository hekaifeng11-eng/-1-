# Ambient Prismatic Background Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a low-intensity PrismaticBurst background behind all portfolio sections after the hero.

**Architecture:** Create an isolated OGL canvas component and an ambient wrapper component. The wrapper owns visibility and reduced-motion state, while CSS keeps the sticky canvas behind translucent editorial sections.

**Tech Stack:** React, OGL, CSS, Vitest, Vite

---

### Task 1: Add Regression Contract

**Files:**
- Modify: `tests/staticPreview.test.js`

- [ ] Add assertions for the ambient range, OGL component, sticky layer, reduced-motion behavior, and unchanged hero.
- [ ] Run `npm test -- tests/staticPreview.test.js` and verify the new test fails.

### Task 2: Add Prismatic Canvas

**Files:**
- Create: `src/PrismaticBurst.jsx`
- Create: `src/PrismaticBurst.css`
- Modify: `package.json`

- [ ] Install `ogl`.
- [ ] Implement the shader component with desktop-capped DPR, visibility pausing, resize cleanup, and configurable colors.
- [ ] Add the canvas container styles.

### Task 3: Integrate Ambient Range

**Files:**
- Modify: `src/App.jsx`
- Modify: `src/styles.css`

- [ ] Add `AmbientBackdrop`.
- [ ] Wrap Profile through Contact in `.ambient-range`.
- [ ] Add sticky background and dark veil.
- [ ] Make later section backgrounds translucent while preserving foreground surfaces.
- [ ] Add reduced-motion degradation without changing mobile styles.

### Task 4: Verify

**Files:**
- Test: `tests/staticPreview.test.js`

- [ ] Run `npm test`.
- [ ] Run `npm run build`.
- [ ] Inspect the desktop preview in the in-app browser.
