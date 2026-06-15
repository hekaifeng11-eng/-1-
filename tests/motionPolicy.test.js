import { describe, expect, it } from "vitest";
import {
  calculateTransparentRatio,
  getMotionProfile,
  getStageEntryAction,
} from "../src/motionPolicy.js";

describe("portfolio motion policy", () => {
  it("completes a skipped section without playing it offscreen", () => {
    expect(getStageEntryAction({
      stageTop: -900,
      stageBottom: -120,
      viewportHeight: 900,
      completed: false,
    })).toBe("complete");
  });

  it("completes a long section once its entrance anchor is far above the viewport", () => {
    expect(getStageEntryAction({
      stageTop: -500,
      stageBottom: 3200,
      viewportHeight: 900,
      completed: false,
    })).toBe("complete");
  });

  it("plays only a section that reaches the viewport entry zone", () => {
    expect(getStageEntryAction({
      stageTop: 620,
      stageBottom: 1400,
      viewportHeight: 900,
      completed: false,
    })).toBe("play");
  });

  it("waits for a section that is still below the viewport", () => {
    expect(getStageEntryAction({
      stageTop: 940,
      stageBottom: 1600,
      viewportHeight: 900,
      completed: false,
    })).toBe("wait");
  });

  it("calculates scratch coverage from actual transparent pixels", () => {
    const alphaValues = Uint8ClampedArray.from([0, 0, 255, 255, 10, 200]);

    expect(calculateTransparentRatio(alphaValues, 16)).toBeCloseTo(0.5);
  });

  it("uses a compact motion profile on phones", () => {
    const mobile = getMotionProfile(390, false);
    const desktop = getMotionProfile(1440, false);

    expect(mobile.compact).toBe(true);
    expect(mobile.portraitRotationY).toBeLessThan(180);
    expect(mobile.distance).toBeLessThan(desktop.distance);
    expect(mobile.durationScale).toBeLessThan(desktop.durationScale);
  });

  it("fully disables motion when reduced motion is requested", () => {
    expect(getMotionProfile(1440, true).reduced).toBe(true);
  });
});
