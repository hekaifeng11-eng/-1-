import { useEffect, useRef } from "react";
import { Mesh, Program, Renderer, Triangle } from "ogl";
import "./PrismaticBurst.css";

const vertexShader = `
attribute vec2 position;
attribute vec2 uv;
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

const fragmentShader = `
precision highp float;

varying vec2 vUv;
uniform vec2 uResolution;
uniform float uTime;
uniform float uIntensity;
uniform float uSpeed;
uniform float uDistort;
uniform float uRayCount;
uniform vec2 uMouse;
uniform vec3 uColorA;
uniform vec3 uColorB;
uniform vec3 uColorC;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0)), f.x), f.y);
}

void main() {
  vec2 ratio = vec2(uResolution.x / max(uResolution.y, 1.0), 1.0);
  vec2 p = (vUv - 0.5) * ratio;
  vec2 origin = (uMouse - 0.5) * vec2(0.28, 0.18);
  p -= origin;

  float time = uTime * uSpeed;
  float radius = length(p);
  float angle = atan(p.y, p.x);
  float bend = noise(p * 2.4 + time * 0.045) * uDistort;
  float spokes = pow(max(0.0, cos(angle * uRayCount + bend + time * 0.12)), 12.0);
  float secondary = pow(max(0.0, cos(angle * (uRayCount * 0.5) - time * 0.08)), 24.0);
  float sweep = 0.52 + 0.48 * sin(radius * 12.0 - time * 0.22 + bend);
  float fade = smoothstep(0.88, 0.02, radius);
  float core = smoothstep(0.42, 0.0, radius);
  float light = (spokes * (0.35 + sweep * 0.65) + secondary * 0.28) * fade;

  vec3 color = mix(uColorA, uColorB, smoothstep(0.05, 0.72, radius));
  color = mix(color, uColorC, spokes * core * 0.46);
  color *= light * uIntensity;
  gl_FragColor = vec4(color, clamp(light * 0.72, 0.0, 0.62));
}
`;

function hexToRgb(hex) {
  const value = hex.replace("#", "");
  const normalized = value.length === 3
    ? value.split("").map((character) => character + character).join("")
    : value;
  const integer = Number.parseInt(normalized, 16);
  return [
    ((integer >> 16) & 255) / 255,
    ((integer >> 8) & 255) / 255,
    (integer & 255) / 255,
  ];
}

export default function PrismaticBurst({
  intensity = 0.72,
  speed = 0.32,
  distort = 1.2,
  rayCount = 18,
  colors = ["#9f2d25", "#29365e", "#c8c5bc"],
}) {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
    const renderer = new Renderer({ dpr, alpha: true, antialias: false });
    const gl = renderer.gl;
    gl.clearColor(0, 0, 0, 0);
    container.appendChild(gl.canvas);

    const program = new Program(gl, {
      vertex: vertexShader,
      fragment: fragmentShader,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        uResolution: { value: [1, 1] },
        uTime: { value: 0 },
        uIntensity: { value: intensity },
        uSpeed: { value: speed },
        uDistort: { value: distort },
        uRayCount: { value: rayCount },
        uMouse: { value: [0.55, 0.42] },
        uColorA: { value: hexToRgb(colors[0]) },
        uColorB: { value: hexToRgb(colors[1]) },
        uColorC: { value: hexToRgb(colors[2]) },
      },
    });
    const mesh = new Mesh(gl, { geometry: new Triangle(gl), program });

    const resize = () => {
      const width = Math.max(container.clientWidth, 1);
      const height = Math.max(container.clientHeight, 1);
      renderer.setSize(width, height);
      program.uniforms.uResolution.value = [gl.drawingBufferWidth, gl.drawingBufferHeight];
    };
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);
    resize();

    let visible = true;
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    }, { threshold: 0.01 });
    observer.observe(container);

    const target = [0.55, 0.42];
    const smooth = [0.55, 0.42];
    const onPointerMove = (event) => {
      target[0] = event.clientX / Math.max(window.innerWidth, 1);
      target[1] = 1 - event.clientY / Math.max(window.innerHeight, 1);
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let time = 0;
    let previous = performance.now();
    const render = (now) => {
      const delta = Math.min((now - previous) / 1000, 0.05);
      previous = now;
      if (visible && !document.hidden) {
        if (!reducedMotion.matches) time += delta;
        smooth[0] += (target[0] - smooth[0]) * 0.025;
        smooth[1] += (target[1] - smooth[1]) * 0.025;
        program.uniforms.uMouse.value = smooth;
        program.uniforms.uTime.value = time;
        renderer.render({ scene: mesh });
      }
      frame = window.requestAnimationFrame(render);
    };
    frame = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onPointerMove);
      resizeObserver.disconnect();
      observer.disconnect();
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      gl.canvas.remove();
    };
  }, [colors, distort, intensity, rayCount, speed]);

  return <div className="prismatic-burst-container" ref={containerRef} aria-hidden="true" />;
}
