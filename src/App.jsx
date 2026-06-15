import { useEffect, useRef, useState } from "react";
import { portfolioData as data } from "./portfolioData.js";
import { usePortfolioMotion } from "./usePortfolioMotion.js";
import { calculateTransparentRatio } from "./motionPolicy.js";
import PrismaticBurst from "./PrismaticBurst.jsx";
import ToolIconCloud from "./ToolIconCloud.jsx";

const SCRATCH_THRESHOLD = 0.16;

function Arrow({ diagonal = false }) {
  return <span aria-hidden="true">{diagonal ? "↗" : "→"}</span>;
}

function HeroVideo() {
  const videoRef = useRef(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return undefined;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) video.play().catch(() => undefined);
      else video.pause();
    }, { threshold: 0.08 });
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  return (
    <video
      ref={videoRef}
      className="hero-video"
      src="/videos/hero-reel.mp4"
      autoPlay
      muted
      loop
      playsInline
      preload="metadata"
    />
  );
}

function SectionLabel({ number, children }) {
  return (
    <div className="section-label">
      <span>{number}</span>
      <p>{children}</p>
    </div>
  );
}

function drawScratchCover(canvas) {
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.max(1, Math.round(width * dpr));
  canvas.height = Math.max(1, Math.round(height * dpr));

  const context = canvas.getContext("2d");
  context.setTransform(dpr, 0, 0, dpr, 0, 0);
  context.globalCompositeOperation = "source-over";
  context.fillStyle = "#0b0b0b";
  context.fillRect(0, 0, width, height);

  context.strokeStyle = "rgba(200, 197, 188, .14)";
  context.lineWidth = 1;
  const centerX = width * 0.58;
  const centerY = height * 0.48;
  for (let radius = 18; radius < Math.max(width, height); radius += 13) {
    context.beginPath();
    context.ellipse(centerX, centerY, radius * 1.45, radius, 0, 0, Math.PI * 2);
    context.stroke();
  }

  context.strokeStyle = "rgba(159, 45, 37, .65)";
  context.beginPath();
  context.moveTo(0, height * 0.18);
  context.lineTo(width, height * 0.82);
  context.stroke();

  context.fillStyle = "rgba(241, 241, 237, .72)";
  context.font = "11px DengXian, sans-serif";
  context.letterSpacing = "2px";
  context.fillText("HOLD + DRAG TO REVEAL", 28, height - 34);
  context.fillStyle = "rgba(241, 241, 237, .35)";
  context.font = "9px DengXian, sans-serif";
  context.fillText("WORKFLOW ARCHIVE 02", 28, height - 18);
}

function ScratchReveal({ active, revealed, onRevealComplete }) {
  const [completing, setCompleting] = useState(false);
  const canvasRef = useRef(null);
  const eraserRef = useRef(null);
  const drawingRef = useRef(false);
  const completingRef = useRef(false);
  const hasScratchedRef = useRef(false);
  const lastPointRef = useRef(null);
  const moveCountRef = useRef(0);
  const scratchDistanceRef = useRef(0);
  const autoRevealTimerRef = useRef(null);
  const completionTimerRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || revealed) return undefined;

    const redraw = () => {
      if (!hasScratchedRef.current) drawScratchCover(canvas);
    };
    redraw();

    const resizeObserver = new ResizeObserver(redraw);
    resizeObserver.observe(canvas);
    return () => resizeObserver.disconnect();
  }, [revealed]);

  const completeReveal = () => {
    if (completingRef.current) return;
    completingRef.current = true;
    drawingRef.current = false;
    window.clearTimeout(autoRevealTimerRef.current);
    setCompleting(true);
    completionTimerRef.current = window.setTimeout(onRevealComplete, 420);
  };

  const getCoverage = () => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return 0;
    const { data: pixels } = context.getImageData(0, 0, canvas.width, canvas.height);
    const alphaValues = [];
    const sampleStep = Math.max(4, Math.floor(Math.min(canvas.width, canvas.height) / 48));
    for (let y = 0; y < canvas.height; y += sampleStep) {
      for (let x = 0; x < canvas.width; x += sampleStep) {
        alphaValues.push(pixels[((y * canvas.width) + x) * 4 + 3]);
      }
    }
    const coverage = calculateTransparentRatio(alphaValues);
    canvas.dataset.coverage = coverage.toFixed(3);
    return coverage;
  };

  const eraseTo = (clientX, clientY, forceCoverageCheck = false) => {
    if (!active || revealed || completingRef.current) return;
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    moveEraser(x, y);

    hasScratchedRef.current = true;
    const previous = lastPointRef.current || { x, y };
    scratchDistanceRef.current += Math.hypot(x - previous.x, y - previous.y);
    context.globalCompositeOperation = "destination-out";
    context.strokeStyle = "#000";
    context.lineWidth = Math.max(82, Math.min(rect.width, rect.height) * 0.22);
    context.lineCap = "round";
    context.lineJoin = "round";
    context.beginPath();
    context.moveTo(previous.x, previous.y);
    context.lineTo(x, y);
    context.stroke();
    context.globalCompositeOperation = "source-over";
    lastPointRef.current = { x, y };

    moveCountRef.current += 1;
    const coverageReached = (forceCoverageCheck || moveCountRef.current % 6 === 0)
      && getCoverage() >= SCRATCH_THRESHOLD;
    if (coverageReached || scratchDistanceRef.current >= rect.width * 0.72) {
      completeReveal();
    }
  };

  const moveEraser = (x, y) => {
    if (eraserRef.current) {
      eraserRef.current.style.opacity = "1";
      eraserRef.current.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(-8deg)`;
    }
  };

  useEffect(() => {
    return () => {
      window.clearTimeout(autoRevealTimerRef.current);
      window.clearTimeout(completionTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !active || revealed) return undefined;

    const handlePointerDown = (event) => {
      drawingRef.current = true;
      lastPointRef.current = null;
      scratchDistanceRef.current = 0;
      moveCountRef.current = 0;
      canvas.setPointerCapture?.(event.pointerId);
      eraseTo(event.clientX, event.clientY);
      window.clearTimeout(autoRevealTimerRef.current);
      autoRevealTimerRef.current = window.setTimeout(completeReveal, 680);
    };
    const handlePointerMove = (event) => {
      const rect = canvas.getBoundingClientRect();
      moveEraser(event.clientX - rect.left, event.clientY - rect.top);
      if (!drawingRef.current) return;
      event.preventDefault();
      eraseTo(event.clientX, event.clientY);
    };
    const handlePointerUp = (event) => {
      if (!drawingRef.current) return;
      eraseTo(event.clientX, event.clientY, true);
      drawingRef.current = false;
      lastPointRef.current = null;
      canvas.releasePointerCapture?.(event.pointerId);
    };
    const handlePointerCancel = () => {
      drawingRef.current = false;
      lastPointRef.current = null;
    };

    canvas.addEventListener("pointerdown", handlePointerDown);
    canvas.addEventListener("pointermove", handlePointerMove);
    canvas.addEventListener("pointerup", handlePointerUp);
      canvas.addEventListener("pointercancel", handlePointerCancel);
      return () => {
        canvas.removeEventListener("pointerdown", handlePointerDown);
      canvas.removeEventListener("pointermove", handlePointerMove);
      canvas.removeEventListener("pointerup", handlePointerUp);
      canvas.removeEventListener("pointercancel", handlePointerCancel);
    };
  }, [active, revealed]);

  if (revealed) return null;

  return (
    <div className={`scratch-reveal ${active ? "is-active" : ""} ${completing ? "is-completing" : ""}`}>
      <canvas
        ref={canvasRef}
        aria-label="按住并拖动擦出工作流视频"
        onPointerLeave={() => {
          if (!drawingRef.current && eraserRef.current) eraserRef.current.style.opacity = "0";
        }}
      />
      <span ref={eraserRef} className="scratch-eraser" aria-hidden="true">ERASE</span>
      <button
        className="scratch-skip"
        type="button"
          disabled={!active}
          onClick={completeReveal}
      >
        点击查看对照
      </button>
      {!active && <span className="scratch-waiting">SCROLL TO ACTIVATE</span>}
    </div>
  );
}

function SynchronizedVideoStack({ videos, active, revealed, restartToken }) {
  const videoRefs = useRef([]);

  useEffect(() => {
    const elements = videoRefs.current.filter(Boolean);
    if (elements.length !== videos.length) return undefined;

    let restarting = false;

    const playTogether = async () => {
      await Promise.all(elements.map((video) => video.play().catch(() => undefined)));
    };

    const restartTogether = async () => {
      if (restarting) return;
      restarting = true;
      elements.forEach((video) => {
        video.pause();
        video.currentTime = 0;
        video.playbackRate = 1;
      });
      await playTogether();
      restarting = false;
    };

    const syncPlayback = () => {
      const [master, follower] = elements;
      if (master.readyState < 3 || follower.readyState < 3 || restarting) return;

      const sharedDuration = Math.min(master.duration, follower.duration);
      if (master.currentTime >= sharedDuration - 0.08 || follower.ended) {
        restartTogether();
        return;
      }

      const drift = follower.currentTime - master.currentTime;
      if (Math.abs(drift) > 0.14) {
        follower.currentTime = master.currentTime;
        follower.playbackRate = 1;
      } else if (Math.abs(drift) > 0.035) {
        follower.playbackRate = drift > 0 ? 0.98 : 1.02;
      } else {
        follower.playbackRate = 1;
      }
    };

    elements.forEach((video) => video.addEventListener("ended", restartTogether));
    if (active && revealed) {
      elements.forEach((video) => video.load());
      restartTogether();
    } else {
      elements.forEach((video) => {
        video.pause();
        if (!revealed) video.currentTime = 0;
      });
    }
    const syncTimer = window.setInterval(syncPlayback, 220);

    return () => {
      window.clearInterval(syncTimer);
      elements.forEach((video) => video.removeEventListener("ended", restartTogether));
    };
  }, [videos, active, revealed, restartToken]);

  return (
    <div className={`project-video-stack ${revealed ? "is-revealed" : "is-hidden"}`}>
      {videos.map((video, index) => (
        <video
          className="project-asset-video"
          src={video}
          key={video}
          ref={(element) => { videoRefs.current[index] = element; }}
          muted
          playsInline
          preload={revealed ? "metadata" : "none"}
        />
      ))}
    </div>
  );
}

function AssetPlaceholder({
  index,
  label,
  image,
  imageAlt,
  imagePosition,
  imageFit,
  videos,
  workflowActive = false,
  workflowReady = false,
  workflowRevealed = false,
  workflowRestartToken = 0,
  onWorkflowReveal,
  large = false,
}) {
  return (
    <div className={`asset-placeholder ${image ? "has-image" : ""} ${videos ? "has-videos" : ""} ${large ? "asset-placeholder-large" : ""}`}>
      {videos && (
        <>
          <SynchronizedVideoStack
            videos={videos}
            active={workflowActive}
            revealed={workflowRevealed}
            restartToken={workflowRestartToken}
          />
          <ScratchReveal
            active={workflowReady}
            revealed={workflowRevealed}
            onRevealComplete={onWorkflowReveal}
          />
        </>
      )}
      {image && (
        <img
          className="project-asset-image"
          src={image}
          alt={imageAlt}
          style={{ objectPosition: imagePosition, objectFit: imageFit }}
        />
      )}
      {!videos && <span className="asset-ghost" aria-hidden="true">{index}</span>}
      {!videos && <span className="asset-index">{index}</span>}
      {!videos && <p>{label}</p>}
      {!image && !videos && <small>素材待补充</small>}
    </div>
  );
}

function Header() {
  return (
    <header className="site-header">
      <a className="brand" href="#hero" aria-label="返回首页">何凯锋</a>
      <nav aria-label="主导航">
        <a href="#profile">关于</a>
        <a href="#projects">项目</a>
        <a href="#strengths">能力</a>
      </nav>
      <a className="contact-link" href="#contact">联系 <Arrow diagonal /></a>
    </header>
  );
}

function Hero() {
  return (
    <section className="hero section-pad" id="hero">
      <div className="hero-meta">
        <span>视觉设计　AI 设计　品牌设计</span>
        <span>PORTFOLIO 2026</span>
      </div>
      <div className="hero-stage" aria-hidden="true">
        <span className="poster-word">VISION</span>
        <div className="hero-video-frame">
          <HeroVideo />
          <span>VIDEO REEL　16 9</span>
        </div>
        <div className="poster-archive">
          <span>CREATIVE INDEX</span>
          <strong>AI DESIGN</strong>
          <p>VISUAL THINKING<br />CONTENT SYSTEM<br />IMAGE MAKING</p>
          <div className="poster-bars" />
        </div>
        <span className="poster-number">26</span>
      </div>
      <div className="hero-title">
        <p>HE KAIFENG　VISUAL PRACTICE</p>
        <h1>让想法成为<br />清晰的视觉结果</h1>
      </div>
    </section>
  );
}

function HeroStatement() {
  return (
    <section className="hero-statement section-pad editorial-section">
      <span className="editorial-mark" aria-hidden="true">✦</span>
      <span>00　DESIGN STATEMENT</span>
      <p>{data.statement}</p>
      <a href="#projects">查看项目 <Arrow /></a>
    </section>
  );
}

function AmbientBackdrop() {
  return (
    <div className="ambient-backdrop" aria-hidden="true">
      <div className="ambient-backdrop-inner">
        <PrismaticBurst
          intensity={1.18}
          speed={0.28}
          distort={1.35}
          rayCount={18}
          colors={["#9f2d25", "#405480", "#d5d2c9"]}
        />
      </div>
    </div>
  );
}

function Profile() {
  return (
    <section className="profile section-pad editorial-section" id="profile">
      <span className="section-ghost" aria-hidden="true">PROFILE</span>
      <SectionLabel number="01">关于　PROFILE</SectionLabel>
      <div className="profile-grid">
        <div className="profile-copy">
          <div className="editorial-kicker"><span>CREATIVE PROFILE</span><span>INDEX 01 04</span></div>
          <h2>在内容与视觉之间<br />建立有效连接</h2>
          <p className="lead">{data.intro}</p>
          <dl className="profile-facts">
            <div><dt>身份定位</dt><dd>视觉设计师　AI 设计师　品牌设计师</dd></div>
            <div><dt>工作方向</dt><dd>AI 内容工作流　视觉表达　数字化项目</dd></div>
            <div><dt>教育背景</dt><dd>{data.education.major}</dd></div>
            <div><dt>联系方式</dt><dd>{data.contact.email}　{data.contact.phone}</dd></div>
          </dl>
        </div>
        <div className="profile-poster">
          <span className="profile-poster-word" aria-hidden="true">HKF</span>
          <div className="profile-portrait-slot" aria-hidden="true" />
          <div className="profile-portrait-flight">
            <div className="profile-portrait-frame">
            <img className="profile-portrait" src="/images/avatar.jpg" alt="何凯锋人物肖像" />
            <span className="asset-index">P01</span>
            <p>人物肖像　PORTRAIT</p>
            </div>
          </div>
          <div className="profile-cross" aria-hidden="true">+</div>
          <div className="barcode" aria-hidden="true" />
          <div className="asset-caption"><span>何凯锋　HE KAIFENG</span><span>PORTRAIT ARCHIVE 01</span></div>
        </div>
      </div>
    </section>
  );
}

function Projects({
  workflowActive,
  workflowReady,
  workflowRevealed,
  workflowRestartToken,
  onWorkflowReveal,
}) {
  return (
    <section className="projects section-pad editorial-section" id="projects">
      <span className="section-ghost" aria-hidden="true">WORK</span>
      <SectionLabel number="02">精选项目　SELECTED WORK</SectionLabel>
      <div className="section-heading">
        <div>
          <span className="editorial-mark" aria-hidden="true">✦</span>
          <h2>通过项目看见<br />方法与判断</h2>
        </div>
        <p>当前版本先建立项目叙事与信息层级　作品图与项目详情将在后续逐步补充</p>
      </div>
      <div className="project-list">
        {data.projects.map((project) => (
          <article className="project-card" id={`project-${project.number}`} key={project.number}>
            <span className="project-index" aria-hidden="true">{project.number}</span>
            <AssetPlaceholder
              index={`P${project.number}`}
              label={project.english}
              image={project.image}
              imageAlt={project.imageAlt}
              imagePosition={project.imagePosition}
              imageFit={project.imageFit}
              videos={project.videos}
              workflowActive={workflowActive}
              workflowReady={workflowReady}
              workflowRevealed={workflowRevealed}
              workflowRestartToken={workflowRestartToken}
              onWorkflowReveal={onWorkflowReveal}
            />
            <div className="project-meta">
              <div className="project-status"><span>ARCHIVE {project.number}</span><span>SELECTED WORK</span></div>
              <div className="project-title-row">
                <span>{project.number}</span>
                <h3>{project.title}</h3>
                <button type="button" aria-label={`${project.title}详情待补充`}><Arrow diagonal /></button>
              </div>
              <p>{project.description}</p>
              <div className="project-footer">
                <span>{project.category}</span>
                <span>{project.tags.join("　")}</span>
              </div>
              <div className="barcode" aria-hidden="true" />
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function Strengths() {
  return (
    <section className="strengths section-pad editorial-section" id="strengths">
      <span className="section-ghost" aria-hidden="true">METHOD</span>
      <SectionLabel number="03">个人优势　CAPABILITIES</SectionLabel>
      <div className="strength-layout">
        <div className="strength-image-frame">
          <ToolIconCloud />
          <div className="strength-cloud-meta"><span>AI TOOL ARCHIVE</span><span>DRAG TO ROTATE</span></div>
          <div className="strength-cloud-cross" aria-hidden="true">+</div>
          <div className="strength-cloud-index" aria-hidden="true">28</div>
        </div>
        <div className="strength-list">
          {data.strengths.map((item) => (
            <article className="strength-card" key={item.index}>
              <span>{item.index}</span>
              <h3>{item.title}</h3>
              <p>{item.body}</p>
            </article>
          ))}
          <div className="tools">
            <span>常用工具</span>
            <p>{data.tools.join("　")}</p>
          </div>
        </div>
      </div>
    </section>
  );
}

function Contact({ setToast }) {
  const copyContact = async () => {
    await navigator.clipboard?.writeText(data.contact.email);
    setToast("邮箱信息待补充　已复制占位文本");
  };

  return (
    <section className="contact section-pad editorial-section" id="contact">
      <span className="contact-poster-word" aria-hidden="true">CONTACT</span>
      <SectionLabel number="04">联系　CONTACT</SectionLabel>
      <div className="contact-main">
        <div className="contact-index"><span>OPEN FOR COLLABORATION</span><span>2026 04</span></div>
        <p>下一段工作可以从一次交流开始</p>
        <h2>让我们一起<br />做出值得被看见的作品</h2>
        <button type="button" onClick={copyContact}>
          <span>联系我</span>
          <small>{data.contact.email}</small>
          <Arrow diagonal />
        </button>
        <div className="contact-seal" aria-hidden="true"><span>HKF</span><small>VISUAL PRACTICE</small></div>
      </div>
      <footer>
        <span>2026 HE KAIFENG</span>
        <span>{data.contact.city}</span>
        <a href="#hero">返回顶部 ↑</a>
      </footer>
    </section>
  );
}

export default function App() {
  const [toast, setToast] = useState("");
  const [workflowReady, setWorkflowReady] = useState(false);
  const [workflowActive, setWorkflowActive] = useState(false);
  const [workflowRevealed, setWorkflowRevealed] = useState(false);
  const [workflowRestartToken, setWorkflowRestartToken] = useState(0);
  const portfolioRef = usePortfolioMotion();

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(""), 2200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    const handleReady = () => setWorkflowReady(true);
    const handleSkip = () => {
      setWorkflowReady(true);
      setWorkflowActive(true);
      setWorkflowRevealed(true);
    };
    const handleActive = (event) => {
      const nextActive = Boolean(event.detail?.active);
      setWorkflowActive(nextActive);
      if (nextActive && workflowRevealed) setWorkflowRestartToken((token) => token + 1);
    };
    window.addEventListener("portfolio:workflow-ready", handleReady);
    window.addEventListener("portfolio:workflow-active", handleActive);
    window.addEventListener("portfolio:workflow-skip", handleSkip);
    return () => {
      window.removeEventListener("portfolio:workflow-ready", handleReady);
      window.removeEventListener("portfolio:workflow-active", handleActive);
      window.removeEventListener("portfolio:workflow-skip", handleSkip);
    };
  }, [workflowRevealed]);

  const revealWorkflow = () => {
    setWorkflowRevealed(true);
    setWorkflowRestartToken((token) => token + 1);
    window.dispatchEvent(new CustomEvent("portfolio:workflow-revealed"));
  };

  return (
    <div ref={portfolioRef}>
      <Header />
      <main>
        <Hero />
        <HeroStatement />
        <div className="ambient-range">
          <AmbientBackdrop />
          <Profile />
          <Projects
            workflowActive={workflowActive}
            workflowReady={workflowReady}
            workflowRevealed={workflowRevealed}
            workflowRestartToken={workflowRestartToken}
            onWorkflowReveal={revealWorkflow}
          />
          <Strengths />
          <Contact setToast={setToast} />
        </div>
      </main>
      <div className={`toast ${toast ? "show" : ""}`} role="status">{toast}</div>
    </div>
  );
}
