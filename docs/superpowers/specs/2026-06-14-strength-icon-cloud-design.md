# Strength Icon Cloud Design

## Goal

Move the existing 3D AI tool icon cloud into the left visual frame of the capabilities section.

## Behavior

- Preserve Fibonacci sphere distribution, automatic rotation, pointer drag rotation, and click-to-focus.
- Remove demo-page title, mode controls, and reset button.
- Pause drawing when the capabilities frame is outside the viewport or the document is hidden.
- Keep the implementation desktop-focused in this phase.

## Visual Integration

- Use a transparent canvas over the existing dark frame.
- Scale the sphere to fill the tall frame without clipping front icons.
- Add restrained archive labels, a crosshair, and drag instructions.
- Keep icons in their original colors while using the portfolio red for guides.

## Verification

- Confirm all local icon assets load.
- Confirm drag and automatic rotation work.
- Confirm click-to-focus works.
- Confirm the animation pauses offscreen.
- Run tests and production build.
