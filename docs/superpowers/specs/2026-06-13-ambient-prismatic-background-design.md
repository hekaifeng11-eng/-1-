# Ambient Prismatic Background Design

## Goal

Add a restrained moving light environment behind the portfolio sections after the hero without reducing readability or making scrolling heavier.

## Placement

- Keep the hero and statement strip unchanged.
- Wrap Profile, Projects, Strengths, and Contact in one ambient range.
- Place a sticky full-viewport WebGL canvas behind those sections.
- Keep all text, cards, images, and videos above the canvas.

## Visual Direction

- Use charcoal black, dark red, paper gray, and a small amount of cold blue.
- Use slow 3D rotation, broad rays, low opacity, and screen blending.
- Add a dark veil above the canvas so it reads as atmosphere rather than a foreground effect.
- Let section backgrounds become slightly translucent while content surfaces remain opaque.

## Performance

- Limit device pixel ratio to 1.25 on desktop.
- Pause rendering when the ambient range is outside the viewport or the document is hidden.
- Respect reduced-motion settings by freezing the effect.
- Do not add or modify mobile-specific behavior in this phase.

## Verification

- Confirm the hero remains visually unchanged.
- Confirm text and media remain readable.
- Confirm the canvas pauses outside the ambient range.
- Check desktop layouts.
- Run tests and production build.
