import { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { getMotionProfile, getStageEntryAction } from "./motionPolicy.js";

gsap.registerPlugin(ScrollTrigger);

function dispatchWorkflowEvent(name, detail) {
  window.dispatchEvent(new CustomEvent(name, { detail }));
}

function createHeroTimeline(scope, compact) {
  const distance = compact ? 48 : 110;
  return gsap.timeline({ paused: true, defaults: { ease: "power4.out" } })
    .fromTo(scope.querySelector(".hero-video-frame"), {
      clipPath: "inset(48% 0 48% 0)",
      scaleY: 0.72,
      y: -distance,
    }, {
      clipPath: "inset(0% 0% 0% 0%)",
      scaleY: 1,
      y: 0,
      duration: compact ? 1.05 : 1.55,
    })
    .fromTo(scope.querySelector(".hero-title h1"), {
      clipPath: "inset(100% 0 0 0)",
      y: distance,
    }, {
      clipPath: "inset(0% 0% 0% 0%)",
      y: 0,
      duration: compact ? 1 : 1.45,
      ease: "expo.out",
    }, "-=0.92")
    .fromTo(scope.querySelectorAll(".hero-title p, .hero-meta span, .poster-word"), {
      y: compact ? 24 : 50,
      opacity: 0,
    }, {
      y: 0,
      opacity: 1,
      duration: compact ? 0.75 : 1.1,
      stagger: compact ? 0.06 : 0.12,
    }, "-=1")
    .fromTo(scope.querySelector(".poster-archive"), {
      clipPath: "inset(0 100% 0 0)",
      x: -distance,
    }, {
      clipPath: "inset(0 0% 0 0)",
      x: 0,
      duration: compact ? 0.9 : 1.35,
    }, "-=0.75")
    .fromTo(scope.querySelector(".poster-number"), {
      x: compact ? 70 : 180,
      scaleX: 0.28,
      transformOrigin: "right center",
      opacity: 0,
    }, {
      x: 0,
      scaleX: 1,
      opacity: 1,
      duration: compact ? 1.15 : 1.7,
      ease: "expo.out",
    }, "-=1.05");
}

function createStatementTimeline(scope, compact) {
  const section = scope.querySelector(".hero-statement");
  return gsap.timeline({ paused: true, defaults: { ease: "power4.out" } })
    .fromTo(section, { clipPath: "inset(0 100% 0 0)" }, {
      clipPath: "inset(0 0% 0 0)",
      duration: compact ? 0.9 : 1.35,
    })
    .fromTo(section.children, { x: compact ? 28 : 70, opacity: 0 }, {
      x: 0,
      opacity: 1,
      stagger: compact ? 0.05 : 0.11,
      duration: compact ? 0.7 : 1.05,
    }, "-=0.75");
}

function createProfileTimeline(scope, compact, portraitFlightPlayed) {
  const section = scope.querySelector(".profile");
  const portrait = section.querySelector(".profile-portrait-flight");
  const slot = section.querySelector(".profile-portrait-slot");
  const distance = compact ? 55 : 150;
  const flightX = compact ? -70 : -Math.min(window.innerWidth * 0.38, 500);
  const flightY = compact ? 110 : 180;
  const timeline = gsap.timeline({ paused: true, defaults: { ease: "power4.out" } });

  timeline
    .fromTo(section.querySelector(".section-label"), { clipPath: "inset(0 100% 0 0)" }, {
      clipPath: "inset(0 0% 0 0)",
      duration: compact ? 0.8 : 1.25,
    }, 0)
    .fromTo(slot, {
      clipPath: "inset(0 100% 0 0)",
      opacity: 0,
    }, {
      clipPath: "inset(0 0% 0 0)",
      opacity: 1,
      duration: compact ? 0.72 : 1.05,
    }, 0.08)
    .fromTo([
      section.querySelector(".editorial-kicker"),
      section.querySelector(".profile-copy h2"),
      section.querySelector(".lead"),
    ], {
      clipPath: "inset(100% 0 0 0)",
      y: distance,
    }, {
      clipPath: "inset(0% 0% 0% 0%)",
      y: 0,
      stagger: compact ? 0.08 : 0.15,
      duration: compact ? 0.9 : 1.35,
    }, 0.22)
    .fromTo(section.querySelectorAll(".profile-facts > div"), {
      x: -distance * 0.6,
      opacity: 0,
    }, {
      x: 0,
      opacity: 1,
      stagger: compact ? 0.05 : 0.11,
      duration: compact ? 0.75 : 1.1,
    }, compact ? 0.76 : 1.05);

  if (!portraitFlightPlayed.current) {
    timeline.fromTo(portrait, {
      x: flightX,
      y: flightY,
      z: compact ? -45 : -100,
      scale: compact ? 0.86 : 0.74,
      rotationX: compact ? -8 : -12,
      rotationY: compact ? -42 : -68,
      rotationZ: compact ? -6 : -12,
      opacity: 1,
      transformOrigin: "center center",
      force3D: true,
    }, {
      x: 0,
      y: 0,
      z: 0,
      scale: 1,
      rotationX: 0,
      rotationY: compact ? 0 : 360,
      rotationZ: 0,
      opacity: 1,
      duration: compact ? 0.9 : 1.55,
      ease: "power2.inOut",
      force3D: true,
      onComplete: () => {
        portraitFlightPlayed.current = true;
      },
    }, 0.12)
      .to(portrait, {
        scale: 0.975,
        duration: compact ? 0.1 : 0.14,
        ease: "power2.in",
      })
      .to(portrait, {
        scale: 1,
        duration: compact ? 0.2 : 0.28,
        ease: "back.out(1.8)",
      });
  } else {
    timeline.set(portrait, { opacity: 1, x: 0, y: 0, rotationX: 0, rotationY: 0, rotationZ: 0, scale: 1 }, 0);
  }

  timeline
    .fromTo([
      section.querySelector(".profile-poster-word"),
      section.querySelector(".profile-cross"),
      section.querySelector(".profile-poster .barcode"),
      section.querySelector(".profile-poster .asset-caption"),
    ], {
      y: compact ? 24 : 52,
      opacity: 0,
    }, {
      y: 0,
      opacity: 1,
      stagger: compact ? 0.05 : 0.1,
      duration: compact ? 0.65 : 0.95,
    }, compact ? 1.1 : 1.55)
    .fromTo(section.querySelector(".section-ghost"), { xPercent: 16 }, {
      xPercent: 0,
      duration: compact ? 1.2 : 2,
      ease: "expo.out",
    }, 0);

  return timeline;
}

function createProjectsHeadingTimeline(scope, compact) {
  const section = scope.querySelector(".projects");
  return gsap.timeline({ paused: true, defaults: { ease: "power4.out" } })
    .fromTo(section.querySelector(".section-label"), { clipPath: "inset(0 100% 0 0)" }, {
      clipPath: "inset(0 0% 0 0)",
      duration: compact ? 0.8 : 1.25,
    })
    .fromTo(section.querySelectorAll(".section-heading > *"), {
      y: compact ? 45 : 120,
      clipPath: "inset(100% 0 0 0)",
    }, {
      y: 0,
      clipPath: "inset(0% 0% 0% 0%)",
      stagger: compact ? 0.07 : 0.14,
      duration: compact ? 0.9 : 1.4,
    }, "-=0.65");
}

function createProfileReplayTimeline(scope, compact) {
  const section = scope.querySelector(".profile");
  const distance = compact ? 34 : 82;
  return gsap.timeline({ paused: true, defaults: { ease: "power4.out" } })
    .fromTo([
      section.querySelector(".editorial-kicker"),
      section.querySelector(".profile-copy h2"),
      section.querySelector(".lead"),
    ], {
      clipPath: "inset(100% 0 0 0)",
      y: distance,
    }, {
      clipPath: "inset(0% 0% 0% 0%)",
      y: 0,
      stagger: compact ? 0.06 : 0.11,
      duration: compact ? 0.72 : 1.05,
    })
    .fromTo(section.querySelectorAll(".profile-facts > div"), {
      x: -distance,
      opacity: 0,
    }, {
      x: 0,
      opacity: 1,
      stagger: compact ? 0.04 : 0.08,
      duration: compact ? 0.62 : 0.9,
    }, "-=0.62")
    .fromTo([
      section.querySelector(".profile-poster-word"),
      section.querySelector(".profile-cross"),
      section.querySelector(".profile-poster .barcode"),
      section.querySelector(".profile-poster .asset-caption"),
    ], {
      y: compact ? 18 : 36,
      opacity: 0,
    }, {
      y: 0,
      opacity: 1,
      stagger: compact ? 0.04 : 0.08,
      duration: compact ? 0.55 : 0.8,
    }, "-=0.48");
}

function createProjectTimeline(card, compact, index) {
  const direction = index % 2 === 0 ? -1 : 1;
  const distance = compact ? 55 : 150;
  return gsap.timeline({ paused: true, defaults: { ease: "power4.out" } })
    .fromTo(card.querySelector(".asset-placeholder"), {
      clipPath: direction < 0 ? "inset(0 100% 0 0)" : "inset(0 0 0 100%)",
      x: direction * distance,
      scaleX: 0.72,
      transformOrigin: direction < 0 ? "left center" : "right center",
    }, {
      clipPath: "inset(0 0% 0 0)",
      x: 0,
      scaleX: 1,
      duration: compact ? 1 : 1.6,
      ease: "expo.out",
    })
    .fromTo(card.querySelector(".project-index"), {
      x: -direction * distance,
      scaleX: 0.35,
      opacity: 0,
    }, {
      x: 0,
      scaleX: 1,
      opacity: 1,
      duration: compact ? 1 : 1.55,
      ease: "expo.out",
    }, "-=1.2")
    .fromTo(card.querySelectorAll(".project-meta > *"), {
      y: compact ? 32 : 75,
      opacity: 0,
    }, {
      y: 0,
      opacity: 1,
      stagger: compact ? 0.05 : 0.12,
      duration: compact ? 0.7 : 1.05,
    }, "-=1.05");
}

function createStrengthsTimeline(scope, compact) {
  const section = scope.querySelector(".strengths");
  const distance = compact ? 50 : 135;
  return gsap.timeline({ paused: true, defaults: { ease: "power4.out" } })
    .fromTo(section.querySelector(".section-label"), { clipPath: "inset(0 100% 0 0)" }, {
      clipPath: "inset(0 0% 0 0)",
      duration: compact ? 0.8 : 1.25,
    })
    .fromTo(section.querySelector(".strength-image-frame"), {
      clipPath: "inset(48% 0 48% 0)",
      y: distance,
      scaleY: 0.72,
    }, {
      clipPath: "inset(0% 0% 0% 0%)",
      y: 0,
      scaleY: 1,
      duration: compact ? 1 : 1.6,
      ease: "expo.out",
    }, "-=0.55")
    .fromTo(section.querySelectorAll(".strength-card"), {
      x: distance,
      opacity: 0,
    }, {
      x: 0,
      opacity: 1,
      stagger: compact ? 0.06 : 0.14,
      duration: compact ? 0.8 : 1.2,
    }, "-=1.15")
    .fromTo(section.querySelector(".tools"), {
      clipPath: "inset(0 100% 0 0)",
      opacity: 0,
    }, {
      clipPath: "inset(0 0% 0 0)",
      opacity: 1,
      duration: compact ? 0.75 : 1.15,
    }, "-=0.65");
}

function createContactTimeline(scope, compact) {
  const section = scope.querySelector(".contact");
  const distance = compact ? 50 : 145;
  return gsap.timeline({ paused: true, defaults: { ease: "power4.out" } })
    .fromTo(section.querySelector(".contact-poster-word"), { xPercent: -20, scaleX: 0.7 }, {
      xPercent: 0,
      scaleX: 1,
      duration: compact ? 1.2 : 2,
      ease: "expo.out",
    })
    .fromTo(section.querySelector(".section-label"), { clipPath: "inset(0 100% 0 0)" }, {
      clipPath: "inset(0 0% 0 0)",
      duration: compact ? 0.8 : 1.2,
    }, "-=1.65")
    .fromTo([
      section.querySelector(".contact-index"),
      section.querySelector(".contact-main > p"),
      section.querySelector(".contact-main h2"),
    ], {
      clipPath: "inset(100% 0 0 0)",
      y: distance,
    }, {
      clipPath: "inset(0% 0% 0% 0%)",
      y: 0,
      stagger: compact ? 0.07 : 0.14,
      duration: compact ? 0.9 : 1.4,
    }, "-=1.25")
    .fromTo(section.querySelector(".contact-main button"), {
      clipPath: "inset(0 100% 0 0)",
      x: -distance,
    }, {
      clipPath: "inset(0 0% 0 0)",
      x: 0,
      duration: compact ? 0.9 : 1.35,
    }, "-=0.85")
    .fromTo([section.querySelector(".contact-seal"), section.querySelector("footer")], {
      y: compact ? 28 : 65,
      opacity: 0,
    }, {
      y: 0,
      opacity: 1,
      stagger: compact ? 0.08 : 0.16,
      duration: compact ? 0.75 : 1.1,
    }, "-=0.7");
}

function createSequence(scope, compact, portraitFlightPlayed) {
  const projectCards = [...scope.querySelectorAll(".project-card")];
  const stages = [
    { id: "hero", trigger: scope.querySelector(".hero"), timeline: createHeroTimeline(scope, compact), replay: true },
    { id: "statement", trigger: scope.querySelector(".hero-statement"), timeline: createStatementTimeline(scope, compact), replay: true },
    {
      id: "profile",
      trigger: scope.querySelector(".profile"),
      timeline: createProfileTimeline(scope, compact, portraitFlightPlayed),
      replayTimeline: createProfileReplayTimeline(scope, compact),
    },
    { id: "projects-heading", trigger: scope.querySelector(".projects"), timeline: createProjectsHeadingTimeline(scope, compact), replay: true },
    ...projectCards.map((card, index) => ({
      id: `project-0${index + 1}`,
      trigger: card,
      timeline: createProjectTimeline(card, compact, index),
      replay: false,
    })),
    { id: "strengths", trigger: scope.querySelector(".strengths"), timeline: createStrengthsTimeline(scope, compact), replay: true },
    { id: "contact", trigger: scope.querySelector(".contact"), timeline: createContactTimeline(scope, compact), replay: true },
  ];

  stages.forEach((stage, index) => {
    stage.index = index;
    stage.state = "idle";
    stage.trigger.dataset.motionState = stage.state;
    stage.timeline.pause(0);
  });

  const playStage = (stage) => {
    if (stage.state !== "idle") return;
    stage.state = "playing";
    stage.trigger.dataset.motionState = "playing";
    stage.timeline.restart();
  };

  const completeStage = (stage) => {
    if (stage.state === "completed") return;
    stage.timeline.progress(1).pause();
    stage.state = "completed";
    stage.trigger.dataset.motionState = "completed";
  };

  const completeSkippedBefore = (currentStage) => {
    stages.slice(0, currentStage.index).forEach((stage) => {
      if (stage.state !== "idle") return;
      const rect = stage.trigger.getBoundingClientRect();
      const action = getStageEntryAction({
        stageTop: rect.top,
        stageBottom: rect.bottom,
        viewportHeight: window.innerHeight,
        completed: stage.state === "completed",
      });
      if (action === "complete") completeStage(stage);
    });
  };

  const handleStageEntry = (stage) => {
    completeSkippedBefore(stage);
    const rect = stage.trigger.getBoundingClientRect();
    const action = getStageEntryAction({
      stageTop: rect.top,
      stageBottom: rect.bottom,
      viewportHeight: window.innerHeight,
      completed: stage.state === "completed",
    });
    if (action === "complete") {
      completeStage(stage);
      return;
    }
    if (stage.id === "project-02") {
      dispatchWorkflowEvent("portfolio:workflow-ready");
      dispatchWorkflowEvent("portfolio:workflow-active", { active: true });
    }
    if (action === "play") playStage(stage);
  };

  stages.forEach((stage) => {
    stage.timeline.eventCallback("onComplete", () => {
      stage.state = "completed";
      stage.trigger.dataset.motionState = "completed";
    });

    stage.scrollTrigger = ScrollTrigger.create({
      trigger: stage.trigger,
      start: stage.id.startsWith("project-") ? "top 76%" : "top 80%",
      end: "bottom 18%",
      onEnter: () => handleStageEntry(stage),
      onEnterBack: () => handleStageEntry(stage),
      onLeave: () => {
        if (stage.id === "project-02") dispatchWorkflowEvent("portfolio:workflow-active", { active: false });
      },
      onLeaveBack: () => {
        if (stage.id === "project-02") dispatchWorkflowEvent("portfolio:workflow-active", { active: false });
      },
    });
  });

  const evaluateIdleStages = () => {
    stages.forEach((stage) => {
      if (stage.state !== "idle") return;
      const rect = stage.trigger.getBoundingClientRect();
      const action = getStageEntryAction({
        stageTop: rect.top,
        stageBottom: rect.bottom,
        viewportHeight: window.innerHeight,
        completed: stage.state === "completed",
      });
      if (action === "complete") completeStage(stage);
      if (action === "play") handleStageEntry(stage);
    });
  };

  let evaluationFrame = window.requestAnimationFrame(evaluateIdleStages);
  const evaluateOnScroll = () => {
    window.cancelAnimationFrame(evaluationFrame);
    evaluationFrame = window.requestAnimationFrame(evaluateIdleStages);
  };
  window.addEventListener("scroll", evaluateOnScroll, { passive: true });

  return () => {
    window.cancelAnimationFrame(evaluationFrame);
    window.removeEventListener("scroll", evaluateOnScroll);
    stages.forEach((stage) => {
      stage.scrollTrigger?.kill();
      stage.timeline.kill();
      stage.replayTimeline?.kill();
      delete stage.trigger.dataset.motionState;
    });
  };
}

export function usePortfolioMotion() {
  const portfolioRef = useRef(null);
  const portraitFlightPlayed = useRef(false);

  useLayoutEffect(() => {
    const scope = portfolioRef.current;
    if (!scope) return undefined;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reducedMotion.matches) {
      scope.dataset.motion = "reduced";
      window.requestAnimationFrame(() => dispatchWorkflowEvent("portfolio:workflow-skip"));
      return undefined;
    }

    scope.dataset.motion = "gsap";
    const motionProfile = getMotionProfile(window.innerWidth, false);
    let cleanupSequence;
    const context = gsap.context(() => {
      cleanupSequence = createSequence(scope, motionProfile.compact, portraitFlightPlayed);
      ScrollTrigger.refresh();
    }, scope);

    return () => {
      cleanupSequence?.();
      context.revert();
      delete scope.dataset.motion;
    };
  }, []);

  return portfolioRef;
}
