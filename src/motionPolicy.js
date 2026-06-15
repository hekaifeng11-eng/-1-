export function getStageEntryAction({
  stageTop,
  stageBottom,
  viewportHeight,
  completed,
}) {
  if (completed) return "complete";
  if (stageBottom <= 0) return "complete";
  if (stageTop < -viewportHeight * 0.35) return "complete";
  if (stageTop <= viewportHeight * 0.78 && stageBottom > viewportHeight * 0.12) return "play";
  return "wait";
}

export function calculateTransparentRatio(alphaValues, transparentThreshold = 24) {
  if (!alphaValues.length) return 0;
  let transparent = 0;
  for (const alpha of alphaValues) {
    if (alpha <= transparentThreshold) transparent += 1;
  }
  return transparent / alphaValues.length;
}

export function getMotionProfile(width, reducedMotion = false) {
  const compact = width <= 760;
  return {
    compact,
    reduced: reducedMotion,
    distance: compact ? 42 : 126,
    durationScale: reducedMotion ? 0 : compact ? 0.68 : 1,
    portraitRotationY: compact ? 70 : 430,
  };
}
