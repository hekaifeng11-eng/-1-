import { useEffect, useRef } from "react";

const ICON_URLS = [
  "/images/tool-icons/openai.jpg",
  "/images/tool-icons/claude.png",
  "/images/tool-icons/gemini.jpg",
  "/images/tool-icons/chatgpt.jpg",
  "/images/tool-icons/grok.jpg",
  "/images/tool-icons/deepseek.png",
  "/images/tool-icons/yuanbao.jpg",
  "/images/tool-icons/obsidian.jpg",
  "/images/tool-icons/midjourney.jpg",
  "/images/tool-icons/reason.png",
  "/images/tool-icons/bird.png",
  "/images/tool-icons/jimeng.png",
  "/images/tool-icons/orbit.png",
  "/images/tool-icons/ima.png",
];

const ICON_COUNT = 28;

function generatePositions(count, radius) {
  const increment = Math.PI * (3 - Math.sqrt(5));
  return Array.from({ length: count }, (_, id) => {
    const y = id * (2 / count) - 1 + 1 / count;
    const ring = Math.sqrt(1 - y * y);
    const phi = id * increment;
    return { id, x: Math.cos(phi) * ring * radius, y: y * radius, z: Math.sin(phi) * ring * radius };
  });
}

const easeOutCubic = (value) => 1 - (1 - value) ** 3;

export default function ToolIconCloud() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const context = canvas.getContext("2d");
    const images = ICON_URLS.map((source) => {
      const image = new Image();
      image.src = source;
      return image;
    });

    let positions = [];
    let visible = true;
    let dragging = false;
    let pointer = { x: 0, y: 0 };
    let previousPointer = { x: 0, y: 0 };
    let rotation = { x: -0.18, y: 0.32 };
    let targetRotation = null;
    let frame = 0;
    let width = 1;
    let height = 1;
    let radius = 180;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(rect.width, 1);
      height = Math.max(rect.height, 1);
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      radius = Math.min(width * 0.37, height * 0.27);
      positions = generatePositions(ICON_COUNT, radius);
      if (!pointer.x && !pointer.y) pointer = { x: width * 0.7, y: height * 0.42 };
    };

    const rotatedPositions = () => {
      const cosX = Math.cos(rotation.x);
      const sinX = Math.sin(rotation.x);
      const cosY = Math.cos(rotation.y);
      const sinY = Math.sin(rotation.y);
      return positions.map((icon) => {
        const rotatedX = icon.x * cosY - icon.z * sinY;
        const rotatedZ = icon.x * sinY + icon.z * cosY;
        const rotatedY = icon.y * cosX + rotatedZ * sinX;
        return { ...icon, rotatedX, rotatedY, rotatedZ };
      }).sort((first, second) => first.rotatedZ - second.rotatedZ);
    };

    const findClickedIcon = (x, y) => [...rotatedPositions()].reverse().find((icon) => {
      const depth = (icon.rotatedZ + radius * 2.2) / (radius * 3.2);
      return Math.hypot(x - width / 2 - icon.rotatedX, y - height / 2 - icon.rotatedY) <= 27 * depth;
    });

    const onPointerDown = (event) => {
      const rect = canvas.getBoundingClientRect();
      const clicked = findClickedIcon(event.clientX - rect.left, event.clientY - rect.top);
      if (clicked) {
        targetRotation = {
          startX: rotation.x,
          startY: rotation.y,
          x: -Math.atan2(clicked.y, Math.hypot(clicked.x, clicked.z)),
          y: Math.atan2(clicked.x, clicked.z),
          startTime: performance.now(),
          duration: 1050,
        };
        return;
      }
      dragging = true;
      previousPointer = { x: event.clientX, y: event.clientY };
      canvas.setPointerCapture?.(event.pointerId);
    };

    const onPointerMove = (event) => {
      const rect = canvas.getBoundingClientRect();
      pointer = { x: event.clientX - rect.left, y: event.clientY - rect.top };
      if (!dragging) return;
      rotation.x += (event.clientY - previousPointer.y) * 0.004;
      rotation.y += (event.clientX - previousPointer.x) * 0.004;
      previousPointer = { x: event.clientX, y: event.clientY };
    };

    const stopDragging = (event) => {
      dragging = false;
      canvas.releasePointerCapture?.(event?.pointerId);
    };

    const render = (now) => {
      if (visible && !document.hidden) {
        context.clearRect(0, 0, width, height);
        if (targetRotation) {
          const progress = Math.min(1, (now - targetRotation.startTime) / targetRotation.duration);
          const eased = easeOutCubic(progress);
          rotation.x = targetRotation.startX + (targetRotation.x - targetRotation.startX) * eased;
          rotation.y = targetRotation.startY + (targetRotation.y - targetRotation.startY) * eased;
          if (progress >= 1) targetRotation = null;
        } else if (!dragging) {
          rotation.x += ((pointer.y - height / 2) / height) * 0.0014;
          rotation.y += 0.0018 + ((pointer.x - width / 2) / width) * 0.0018;
        }

        rotatedPositions().forEach((icon) => {
          const depth = (icon.rotatedZ + radius * 2.2) / (radius * 3.2);
          const size = 30 * depth;
          const alpha = Math.max(0.2, Math.min(1, (icon.rotatedZ + radius * 1.2) / (radius * 1.8)));
          const image = images[icon.id % images.length];
          context.save();
          context.globalAlpha = alpha;
          context.translate(width / 2 + icon.rotatedX, height / 2 + icon.rotatedY);
          context.beginPath();
          context.arc(0, 0, size + 3, 0, Math.PI * 2);
          context.fillStyle = "rgba(241, 241, 237, .08)";
          context.fill();
          context.strokeStyle = icon.rotatedZ > 0 ? "rgba(159, 45, 37, .48)" : "rgba(241, 241, 237, .12)";
          context.stroke();
          if (image.complete && image.naturalWidth) {
            context.beginPath();
            context.arc(0, 0, size, 0, Math.PI * 2);
            context.clip();
            context.drawImage(image, -size, -size, size * 2, size * 2);
          }
          context.restore();
        });
      }
      frame = window.requestAnimationFrame(render);
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    }, { threshold: 0.01 });
    visibilityObserver.observe(canvas);
    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerup", stopDragging);
    canvas.addEventListener("pointercancel", stopDragging);
    canvas.addEventListener("pointerleave", stopDragging);
    resize();
    frame = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerup", stopDragging);
      canvas.removeEventListener("pointercancel", stopDragging);
      canvas.removeEventListener("pointerleave", stopDragging);
    };
  }, []);

  return <canvas ref={canvasRef} className="tool-icon-cloud" aria-label="可拖动旋转的 AI 工具图标云" />;
}
