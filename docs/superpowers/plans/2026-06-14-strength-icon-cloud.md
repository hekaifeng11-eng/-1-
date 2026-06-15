# Strength Icon Cloud Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Embed the existing interactive AI icon cloud in the capabilities visual frame.

**Architecture:** Port the standalone Canvas 2D logic into a self-contained React component. Copy the icon assets into public files and let the component own rendering, interaction, resize, visibility, and cleanup.

**Tech Stack:** React, Canvas 2D, CSS, Vitest, Vite

---

### Task 1: Regression Contract
- [ ] Add a failing static preview test for the icon cloud component, assets, interactions, and offscreen pause.
- [ ] Run the focused test and confirm failure.

### Task 2: Component and Assets
- [ ] Copy the selected AI icon assets into `public/images/tool-icons`.
- [ ] Create `src/ToolIconCloud.jsx`.
- [ ] Implement sphere distribution, rendering, drag, click focus, visibility pause, and cleanup.

### Task 3: Capabilities Integration
- [ ] Replace the empty strength visual frame with `ToolIconCloud`.
- [ ] Add desktop visual integration styles without changing mobile behavior.

### Task 4: Verification
- [ ] Run all tests.
- [ ] Run production build.
- [ ] Verify automatic rotation, drag, click focus, and layout in the browser.
