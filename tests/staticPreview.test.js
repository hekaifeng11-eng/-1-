import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("Open Design static preview", () => {
  it("loads the compiled portfolio instead of the Vite JSX source", () => {
    const html = readFileSync("he-kaifeng-portfolio.html", "utf8");

    expect(html).not.toContain("/src/main.jsx");
    expect(html).toContain("./dist/assets/");
  });

  it("keeps decorative motion out of the editorial sections", () => {
    const app = readFileSync("src/App.jsx", "utf8");
    const styles = readFileSync("src/styles.css", "utf8");

    expect(app).not.toContain('className="cursor"');
    expect(styles).not.toContain(".hero-scanlines");
    expect(styles).not.toContain(".visual-orbit");
    expect(app).not.toContain("function BlurHighlight");
    expect(app).not.toContain("<BlurHighlight");
    expect(styles).not.toContain("@keyframes blur-highlight-sweep");
    expect(app).not.toContain('className="hero-black-hole"');
    expect(styles).not.toContain("@keyframes black-hole-orbit");
  });

  it("adds code-native editorial structures after the hero only", () => {
    const app = readFileSync("src/App.jsx", "utf8");
    const heroSource = app.slice(app.indexOf("function Hero()"), app.indexOf("function HeroStatement()"));

    expect(heroSource).not.toContain("editorial-mark");
    expect(app).toContain('className="editorial-mark"');
    expect(app).toContain('className="profile-poster"');
    expect(app).toContain('className="project-index"');
    expect(app).toContain('className="contact-poster-word"');
    expect(app).toContain('className="barcode"');
  });

  it("uses the restrained dark editorial palette after the hero", () => {
    const styles = readFileSync("src/styles.css", "utf8");

    expect(styles).toContain("--accent-red: #9f2d25");
    expect(styles).toContain(".editorial-section::before");
    expect(styles).toContain("repeating-radial-gradient");
    expect(styles).toContain(".project-index");
    expect(styles).toContain(".contact-poster-word");
  });

  it("keeps the profile poster monogram clear of the generic asset number", () => {
    const app = readFileSync("src/App.jsx", "utf8");
    const styles = readFileSync("src/styles.css", "utf8");

    expect(app).toContain('className="profile-portrait"');
    expect(app).toContain('src="/images/avatar.jpg"');
    expect(styles).toContain(".profile-poster .asset-ghost { display: none; }");
    expect(styles).toContain(".profile-portrait");
    expect(styles).toContain("mix-blend-mode: screen");
    expect(styles).toContain("bottom: 86px");
    expect(styles).toContain("font: 400 clamp(90px, 10vw, 160px)");
  });

  it("uses the social account asset in project 03", () => {
    const app = readFileSync("src/App.jsx", "utf8");
    const data = readFileSync("src/portfolioData.js", "utf8");
    const styles = readFileSync("src/styles.css", "utf8");

    expect(data).toContain('image: "/images/social-account-03.png"');
    expect(app).toContain('className="project-asset-image"');
    expect(styles).toContain(".asset-placeholder.has-image");
    expect(styles).toContain(".project-asset-image");
  });

  it("splits project 02 into two stacked workflow videos", () => {
    const app = readFileSync("src/App.jsx", "utf8");
    const data = readFileSync("src/portfolioData.js", "utf8");
    const styles = readFileSync("src/styles.css", "utf8");
    const motion = readFileSync("src/usePortfolioMotion.js", "utf8");

    expect(data).toContain('"/videos/workflow-02-top.mp4"');
    expect(data).toContain('"/videos/workflow-02-bottom.mp4"');
    expect(app).toContain("project-video-stack ${revealed");
    expect(app).toContain('className="project-asset-video"');
    expect(app).toContain("function SynchronizedVideoStack");
    expect(app).toContain("syncPlayback");
    expect(app).toContain("Math.abs(drift) > 0.14");
    expect(app).toContain("window.setInterval(syncPlayback, 220)");
    expect(app).not.toContain("project-asset-video\"\n              src={video}\n              key={video}\n              autoPlay\n              muted\n              loop");
    expect(styles).toContain("grid-template-rows: repeat(2, minmax(0, 1fr))");
    expect(app).toContain("active={workflowActive}");
    expect(app).toContain("revealed={workflowRevealed}");
    expect(motion).not.toContain('card.querySelector(".project-video-stack")');
    expect(styles).not.toContain(".project-video-stack { will-change: transform, opacity;");
  });

  it("keeps project 02 scratch reveal interactive without trapping page scroll", () => {
    const app = readFileSync("src/App.jsx", "utf8");
    const styles = readFileSync("src/styles.css", "utf8");

    expect(app).toContain("function ScratchReveal");
    expect(app).toContain("canvas.clientWidth");
    expect(app).toContain('globalCompositeOperation = "destination-out"');
    expect(app).toContain("SCRATCH_THRESHOLD");
    expect(app).toContain("calculateTransparentRatio");
    expect(app).toContain('context.lineCap = "round"');
    expect(app).toContain('className="scratch-skip"');
    expect(app).toContain("onRevealComplete");
    expect(app).toContain("completeReveal");
    expect(app).toContain("completionTimerRef");
    expect(app).not.toContain("requestAnimationFrame(expand)");
    expect(app).toContain("moveEraser");
    expect(app).toContain("workflowRevealed");
    expect(app).toContain("workflowActive");
    expect(app).toContain("restartToken");
    expect(app).toContain("active={workflowReady}");
    expect(styles).toContain(".scratch-reveal");
    expect(styles).toContain("background: transparent");
    expect(styles).toContain(".scratch-eraser");
    expect(styles).toContain("touch-action: none");
    expect(styles).toContain(".scratch-reveal.is-completing canvas");
    expect(app).not.toContain('window.addEventListener("wheel"');
    expect(app).not.toContain('window.addEventListener("touchmove"');
  });

  it("uses viewport-driven soft sequencing without forced scrolling", () => {
    const motion = readFileSync("src/usePortfolioMotion.js", "utf8");

    expect(motion).toContain("id: `project-0${index + 1}`");
    expect(motion).toContain('"project-02"');
    expect(motion).toContain('"portfolio:workflow-ready"');
    expect(motion).toContain("completeSkippedBefore");
    expect(motion).toContain("getStageEntryAction");
    expect(motion).toContain("onComplete");
    expect(motion).not.toContain("scrollIntoView");
    expect(motion).not.toContain("unlockNext");
    expect(motion).not.toContain("sequenceState");
  });

  it("flies the portrait card into its slot once with stable 3D keyframes", () => {
    const app = readFileSync("src/App.jsx", "utf8");
    const motion = readFileSync("src/usePortfolioMotion.js", "utf8");
    const styles = readFileSync("src/styles.css", "utf8");

    expect(app).toContain('className="profile-portrait-slot"');
    expect(motion).not.toContain('from "gsap/MotionPathPlugin"');
    expect(motion).not.toContain("motionPath");
    expect(motion).toContain("rotationY: compact ? 0 : 360");
    expect(motion).toContain("portraitFlightPlayed");
    expect(motion).toContain("rotationY");
    expect(motion).toContain("createProfileReplayTimeline");
    expect(motion).toContain("stage.replayTimeline?.kill()");
    expect(styles).toContain("perspective:");
    expect(styles).toContain("transform-style: preserve-3d");
  });

  it("keeps the hero title spacious instead of filling the viewport", () => {
    const styles = readFileSync("src/styles.css", "utf8");

    expect(styles).toContain("max-width: 510px");
    expect(styles).toContain("clamp(38px, 3.5vw, 62px)");
    expect(styles).toContain("line-height: 1.04");
    expect(styles).toContain('--font-display: "Songti SC"');
    expect(styles).toContain("bottom: 128px");
  });

  it("removes punctuation from visible portfolio copy", () => {
    const app = readFileSync("src/App.jsx", "utf8");
    const data = readFileSync("src/portfolioData.js", "utf8");

    expect(`${app}${data}`).not.toMatch(/[，。；：、·]/);
    expect(app).not.toContain("视觉设计 / AI 设计 / 品牌设计");
  });

  it("reserves a clean video frame in the hero poster", () => {
    const app = readFileSync("src/App.jsx", "utf8");
    const styles = readFileSync("src/styles.css", "utf8");

    expect(app).toContain('className="hero-video-frame"');
    expect(app).toContain('className="hero-video"');
    expect(app).toContain('src="/videos/hero-reel.mp4"');
    expect(app).toContain("autoPlay");
    expect(app).toContain("muted");
    expect(app).toContain("loop");
    expect(app).toContain("playsInline");
    expect(app).toContain('className="poster-word"');
    expect(app).toContain('className="poster-archive"');
    expect(app).toContain('className="poster-number"');
    expect(app).not.toContain('className="hero-sculpture"');
    expect(app).not.toContain("hero-wire");
    expect(app).not.toContain("poster-orbit");
    expect(styles).toContain(".hero-video-frame");
    expect(styles).toContain("object-fit: cover");
    expect(styles).toContain("object-position: center 35%");
    expect(styles).toContain("height: 58%");
    expect(styles).not.toContain("background-size: 72px 72px");
  });

  it("keeps the outlined poster number complete below the video frame", () => {
    const styles = readFileSync("src/styles.css", "utf8");

    expect(styles).toContain("-webkit-text-stroke");
    expect(styles).toContain("color: transparent");
    expect(styles).toContain("bottom: 3%");
  });

  it("places the hero statement in a separate strip below the poster", () => {
    const app = readFileSync("src/App.jsx", "utf8");
    const styles = readFileSync("src/styles.css", "utf8");

    expect(app).toContain('<section className="hero-statement section-pad editorial-section">');
    expect(styles).toContain(".hero-statement");
    expect(styles).not.toContain(".hero-bottom {");
  });

  it("keeps the capabilities visual as one clean long image frame", () => {
    const app = readFileSync("src/App.jsx", "utf8");
    const strengthsSource = app.slice(app.indexOf("function Strengths()"), app.indexOf("function Contact("));

    expect(strengthsSource).toContain('className="strength-image-frame"');
    expect(strengthsSource).not.toContain('src="/images/ai-toolset-01.png"');
    expect(strengthsSource).not.toContain('className="strength-intro"');
    expect(strengthsSource).not.toContain('className="constructive-figure"');
  });

  it("uses a reusable GSAP ScrollTrigger motion system", () => {
    const app = readFileSync("src/App.jsx", "utf8");
    const motion = readFileSync("src/usePortfolioMotion.js", "utf8");
    const styles = readFileSync("src/styles.css", "utf8");
    const packageJson = readFileSync("package.json", "utf8");

    expect(packageJson).toContain('"gsap"');
    expect(app).toContain("usePortfolioMotion");
    expect(app).toContain("ref={portfolioRef}");
    expect(motion).toContain('from "gsap"');
    expect(motion).toContain('from "gsap/ScrollTrigger"');
    expect(motion).toContain("useLayoutEffect");
    expect(motion).toContain("gsap.context");
    expect(motion).toContain("ScrollTrigger.create");
    expect(motion).toContain("playStage(stage)");
    expect(motion).toContain("completeSkippedBefore");
    expect(motion).toContain('stage.state = "idle"');
    expect(motion).toContain("prefers-reduced-motion");
    expect(motion).toContain("getMotionProfile");
    expect(styles).toContain("@media (prefers-reduced-motion: reduce)");
  });

  it("keeps the filtered profile portrait entrance on the compositor", () => {
    const motion = readFileSync("src/usePortfolioMotion.js", "utf8");
    const styles = readFileSync("src/styles.css", "utf8");
    const profileMotion = motion.slice(motion.indexOf("function createProfileTimeline"), motion.indexOf("function createProjectsHeadingTimeline"));

    expect(profileMotion).toContain("force3D: true");
    expect(profileMotion).not.toContain('clipPath: "inset(0 0 0 75%)"');
    expect(profileMotion).not.toContain("scaleX: 0.82");
    expect(styles).toContain('[data-motion="gsap"] .profile-portrait-flight');
    expect(styles).not.toContain('[data-motion="gsap"] .profile-portrait-flight {\n  backface-visibility: hidden;');
  });

  it("adds a restrained prismatic environment after the hero only", () => {
    const app = readFileSync("src/App.jsx", "utf8");
    const burst = readFileSync("src/PrismaticBurst.jsx", "utf8");
    const styles = readFileSync("src/styles.css", "utf8");
    const packageJson = readFileSync("package.json", "utf8");
    const heroSource = app.slice(app.indexOf("function Hero()"), app.indexOf("function HeroStatement()"));

    expect(packageJson).toContain('"ogl"');
    expect(app).toContain("function AmbientBackdrop");
    expect(app).toContain('className="ambient-range"');
    expect(app).toContain('className="ambient-backdrop"');
    expect(app).toContain("<PrismaticBurst");
    expect(heroSource).not.toContain("PrismaticBurst");
    expect(burst).toContain("Math.min(window.devicePixelRatio || 1, 1.25)");
    expect(burst).toContain("IntersectionObserver");
    expect(burst).toContain("document.hidden");
    expect(styles).toContain(".ambient-backdrop-inner");
    expect(styles).toContain("position: sticky");
    expect(styles).toContain(".ambient-range .editorial-section");
    expect(styles).toContain("@media (prefers-reduced-motion: reduce)");
  });

  it("embeds the interactive AI tool icon cloud in the capabilities frame", () => {
    const app = readFileSync("src/App.jsx", "utf8");
    const cloud = readFileSync("src/ToolIconCloud.jsx", "utf8");
    const styles = readFileSync("src/styles.css", "utf8");

    expect(app).toContain('import ToolIconCloud from "./ToolIconCloud.jsx"');
    expect(app).toContain("<ToolIconCloud");
    expect(cloud).toContain("generatePositions");
    expect(cloud).toContain("IntersectionObserver");
    expect(cloud).toContain("pointerdown");
    expect(cloud).toContain("pointermove");
    expect(cloud).toContain("targetRotation");
    expect(cloud).toContain("/images/tool-icons/openai.jpg");
    expect(cloud).toContain("document.hidden");
    expect(styles).toContain(".tool-icon-cloud");
    expect(styles).toContain(".strength-cloud-meta");
  });
});
