"use client";
import {
  useEffect,
  useRef,
  useState,
  type MouseEvent,
  type CSSProperties,
  type FormEvent,
} from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { SplitText } from "gsap/SplitText";
import { createPortal } from "react-dom";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";

import {
  MessageCircle,
  Mail,
  MapPin,
  Send,
  CheckCircle2,
  Package,
  Search,
  ArrowUpRight,
  ArrowLeft,
  ArrowRight,
  Boxes,
  Factory,
  Truck,
  Coffee,
  ShoppingBag,
  Music2,
  type LucideIcon,
} from "lucide-react";

import styles from "./hero-section.module.css";
gsap.registerPlugin(ScrollTrigger, useGSAP, SplitText);
const vertexShader = `
attribute vec2 a_position;
void main() {
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`;
const fragmentShader = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 u_resolution;
uniform float u_time;
float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(
    mix(a, b, f.x),
    mix(c, d, f.x),
    f.y
  );
}
float fbm(vec2 p) {
  float value = 0.0;
  float amplitude = 0.5;
  for (int i = 0; i < 4; i++) {
    value += amplitude * noise(p);
    p = p * 2.02 + vec2(17.2, 9.7);
    amplitude *= 0.5;
  }
  return value;
}
float ridgedFbm(vec2 p) {
  float value = 0.0;
  float amplitude = 0.5;
  for (int i = 0; i < 3; i++) {
    float n = noise(p);
    float ridge = 1.0 - abs(n * 2.0 - 1.0);
    value += ridge * amplitude;
    p = p * 2.04 + vec2(11.7, 8.3);
    amplitude *= 0.5;
  }
  return value / 0.875;
}
vec3 bluePalette(float density) {
  vec3 iceBlue = vec3(0.965, 0.978, 0.990);
  vec3 paleBlue = vec3(0.835, 0.905, 0.955);
  vec3 powderBlue = vec3(0.635, 0.785, 0.895);
  vec3 royalBlue = vec3(0.365, 0.565, 0.755);
  vec3 deepBlue = vec3(0.235, 0.405, 0.610);
  vec3 color = mix(
    iceBlue,
    paleBlue,
    smoothstep(0.18, 0.48, density)
  );
  color = mix(
    color,
    powderBlue,
    smoothstep(0.40, 0.67, density) * 0.88
  );
  color = mix(
    color,
    royalBlue,
    smoothstep(0.60, 0.82, density) * 0.72
  );
  color = mix(
    color,
    deepBlue,
    smoothstep(0.76, 0.96, density) * 0.48
  );
  return color;
}
vec3 renderSmoke(vec2 p, vec2 uv, float time) {
  float warpX = fbm(
    p * 1.12 + vec2(time * 0.035, 2.7)
  );
  float warpY = fbm(
    p * 1.12 + vec2(4.2, -time * 0.028)
  );
  vec2 warped = p + (
    vec2(warpX, warpY) - 0.5
  ) * 0.92;
  float cloud = fbm(
    warped * 1.55 +
    vec2(time * 0.018, -time * 0.014)
  );
  float secondary = fbm(
    warped * 2.75 +
    vec2(-time * 0.022, time * 0.016)
  );
  float ridges = ridgedFbm(
    warped * 4.15 +
    vec2(time * 0.012, 5.4)
  );
  float fine = fbm(
    warped * 7.0 +
    vec2(-time * 0.018, 8.1)
  );
  float flow = 0.5 + 0.5 * sin(
    (
      warped.x * 2.15 +
      warped.y * 1.55 +
      cloud * 2.2 +
      secondary
    ) * 3.14159
  );
  float density = clamp(
    cloud * 0.48 +
    secondary * 0.22 +
    ridges * 0.20 +
    flow * 0.07 +
    fine * 0.03,
    0.0,
    1.0
  );
  float edgeDistance = length(
    (uv - 0.5) * vec2(1.0, 0.92)
  );
  float edgeWeight = smoothstep(
    0.28,
    0.92,
    edgeDistance
  );
  density = clamp(
    density + edgeWeight * 0.13,
    0.0,
    1.0
  );
  vec3 color = bluePalette(density);
  float ribbon = smoothstep(
    0.56,
    0.84,
    ridges * 0.62 + secondary * 0.38
  );
  color = mix(
    color,
    vec3(0.255, 0.445, 0.665),
    ribbon * 0.24 * edgeWeight
  );
  float highlight = smoothstep(
    0.67,
    0.92,
    fine * 0.55 + ridges * 0.45
  );
  color = mix(
    color,
    vec3(0.875, 0.950, 0.985),
    highlight * 0.18
  );
  color *= 0.975 + cloud * 0.055;
  return color;
}
void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution.xy;
  vec2 p = (
    gl_FragCoord.xy -
    0.5 * u_resolution.xy
  ) / min(
    u_resolution.x,
    u_resolution.y
  );
  p *= 1.42;
  float time = u_time * 0.62;
  vec3 color = renderSmoke(p, uv, time);
  vec2 centerPoint = (
    uv - vec2(0.50, 0.49)
  ) * vec2(1.0, 0.88);
  float centerMask = 1.0 - smoothstep(
    0.12,
    0.78,
    length(centerPoint)
  );
  color = mix(
    color,
    vec3(0.975, 0.984, 0.992),
    centerMask * 0.88
  );
  vec2 logoPoint = (
    uv - vec2(0.145, 0.885)
  ) / vec2(0.25, 0.15);
  float logoMask = 1.0 - smoothstep(
    0.32,
    1.18,
    length(logoPoint)
  );
  color = mix(
    color,
    vec3(0.978, 0.986, 0.993),
    logoMask * 0.94
  );
  float grain = hash21(gl_FragCoord.xy);
  color += (grain - 0.5) * 0.010;
  gl_FragColor = vec4(
    clamp(color, 0.0, 1.0),
    1.0
  );
}
`;
function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.error(
      "Blue smoke shader compilation failed:",
      gl.getShaderInfoLog(shader)
    );
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}
function SmokeShaderBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "low-power",
    });
    if (!gl) {
      canvas.style.display = "none";
      return;
    }
    const vertex = compileShader(
      gl,
      gl.VERTEX_SHADER,
      vertexShader
    );
    const fragment = compileShader(
      gl,
      gl.FRAGMENT_SHADER,
      fragmentShader
    );
    if (!vertex || !fragment) {
      canvas.style.display = "none";
      if (vertex) gl.deleteShader(vertex);
      if (fragment) gl.deleteShader(fragment);
      return;
    }
    const program = gl.createProgram();
    if (!program) {
      canvas.style.display = "none";
      gl.deleteShader(vertex);
      gl.deleteShader(fragment);
      return;
    }
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error(
        "Blue smoke shader linking failed:",
        gl.getProgramInfoLog(program)
      );
      canvas.style.display = "none";
      gl.deleteProgram(program);
      gl.deleteShader(vertex);
      gl.deleteShader(fragment);
      return;
    }
    gl.useProgram(program);
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    const positionLocation = gl.getAttribLocation(
      program,
      "a_position"
    );
    const resolutionLocation = gl.getUniformLocation(
      program,
      "u_resolution"
    );
    const timeLocation = gl.getUniformLocation(
      program,
      "u_time"
    );
    if (
      positionLocation < 0 ||
      resolutionLocation === null ||
      timeLocation === null
    ) {
      canvas.style.display = "none";
      gl.deleteProgram(program);
      gl.deleteShader(vertex);
      gl.deleteShader(fragment);
      return;
    }
    const buffer = gl.createBuffer();
    if (!buffer) {
      canvas.style.display = "none";
      gl.deleteProgram(program);
      gl.deleteShader(vertex);
      gl.deleteShader(fragment);
      return;
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([
        -1, -1,
        3, -1,
        -1, 3,
      ]),
      gl.STATIC_DRAW
    );
    gl.enableVertexAttribArray(positionLocation);
    gl.vertexAttribPointer(
      positionLocation,
      2,
      gl.FLOAT,
      false,
      0,
      0
    );
    let frameId: number | null = null;
    let running = false;
    let contextLost = false;
    let elapsedSeconds = 0;
    let previousFrameTime = 0;
    let lastRenderTime = 0;
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const resizeCanvas = () => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height || contextLost) return;
      const pixelArea = rect.width * rect.height;
      const budgetScale = Math.sqrt(
        1500000 / Math.max(pixelArea, 1)
      );
      const dpr = Math.min(
        window.devicePixelRatio || 1,
        1.15,
        budgetScale
      );
      const width = Math.max(
        1,
        Math.round(rect.width * dpr)
      );
      const height = Math.max(
        1,
        Math.round(rect.height * dpr)
      );
      if (
        canvas.width !== width ||
        canvas.height !== height
      ) {
        canvas.width = width;
        canvas.height = height;
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    const draw = () => {
      if (contextLost || gl.isContextLost()) return;
      gl.useProgram(program);
      gl.uniform2f(
        resolutionLocation,
        canvas.width,
        canvas.height
      );
      gl.uniform1f(
        timeLocation,
        elapsedSeconds
      );
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const stopAnimation = () => {
      running = false;
      previousFrameTime = 0;
      if (frameId !== null) {
        window.cancelAnimationFrame(frameId);
        frameId = null;
      }
    };
    const render = (timestamp: number) => {
      frameId = null;
      if (!running || document.hidden || contextLost) return;
      if (timestamp - lastRenderTime < 1000 / 24) {
        frameId = window.requestAnimationFrame(render);
        return;
      }
      if (previousFrameTime !== 0) {
        const delta = Math.min(
          (timestamp - previousFrameTime) / 1000,
          0.05
        );
        elapsedSeconds += delta;
      }
      previousFrameTime = timestamp;
      lastRenderTime = timestamp;
      draw();
      if (running && !document.hidden && !contextLost) {
        frameId = window.requestAnimationFrame(render);
      }
    };
    const startAnimation = () => {
      if (
        running ||
        document.hidden ||
        contextLost ||
        prefersReducedMotion
      ) {
        return;
      }
      running = true;
      previousFrameTime = 0;
      lastRenderTime = 0;
      frameId = window.requestAnimationFrame(render);
    };
    const handleContextLost = (event: Event) => {
      event.preventDefault();
      contextLost = true;
      stopAnimation();
      canvas.style.display = "none";
    };
    const handleVisibilityChange = () => {
      if (document.hidden) {
        stopAnimation();
      } else if (!contextLost) {
        resizeCanvas();
        draw();
        startAnimation();
      }
    };
    const handleResize = () => {
      resizeCanvas();
      if (!document.hidden && !contextLost) {
        draw();
      }
    };
    canvas.addEventListener(
      "webglcontextlost",
      handleContextLost,
      false
    );
    resizeCanvas();
    draw();
    startAnimation();
    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(handleResize);
      resizeObserver.observe(canvas);
    }
    window.addEventListener(
      "resize",
      handleResize,
      { passive: true }
    );
    document.addEventListener(
      "visibilitychange",
      handleVisibilityChange
    );
    return () => {
      stopAnimation();
      resizeObserver?.disconnect();
      window.removeEventListener(
        "resize",
        handleResize
      );
      document.removeEventListener(
        "visibilitychange",
        handleVisibilityChange
      );
      canvas.removeEventListener(
        "webglcontextlost",
        handleContextLost
      );
      if (!gl.isContextLost()) {
        gl.bindBuffer(gl.ARRAY_BUFFER, null);
        gl.deleteBuffer(buffer);
        gl.deleteProgram(program);
        gl.deleteShader(vertex);
        gl.deleteShader(fragment);
      }
    };
  }, []);
  return (
    <div
      className={styles.aurora}
      aria-hidden="true"
    >
      <canvas ref={canvasRef} />
    </div>
  );
}
const PRODUCTS = [
  {
    file: "produk-2.png",
    title: "Gelas Plastik atau Gelas Kertas",
    description: "Gelas kertas berkualitas tinggi untuk minuman panas dan dingin.",
  },
  {
    file: "produk-3.png",
    title: "Paper Bowl",
    description: "Mangkuk kertas atau plastik kokoh untuk sup, mie, dan dessert.",
  },
  {
    file: "produk-4.png",
    title: "Kraft Food Box",
    description: "Kotak kemasan kraft untuk produk makanan.",
  },
  {
    file: "produk-5.png",
    title: "Sleeve & Holder",
    description: "Cup sleeve dan carrier untuk minuman panas.",
  },
  {
    file: "produk-6.png",
    title: "Paper Bag",
    description: "Tas kertas ramah lingkungan dengan pegangan yang diperkuat..",
  },
  {
    file: "produk-7.png",
    title: "Standing Pouch",
    description: "Kantong praktis yang rapat dan tahan lama untuk berbagai produk.",
  },
  {
    file: "produk-8.png",
    title: "Box Kardus",
    description: "Kotak kokoh untuk pengiriman dan penyimpanan produk.",
    
  },
    {
    file: "produk-9.jpeg",
    title: "Kemasan Makanan",
    description: "Kemasan aman dan higienis untuk produk makanan..",
  },
  {
    file: "produk-10.webp",
    title: "Paper Bag",
    description: "Tas kertas praktis untuk membawa dan mempercantik produk.",
  },
  {
    file: "produk-11.jpeg",
    title: "Coffee Cup / Gelas Kopi",
    description: "Gelas plastik atau kertas untuk minuman panas dan dingin.",
  },
  {
    file: "produk-12.jpg",
    title: "Custom Packaging",
    description: "Solusi kemasan lain, seperti plastik baju dan kebutuhan lainnya.",
  },
];

const ACTIONS = [
  {
    href: "#contact",
    label: "Konsultasi Sekarang",
    Icon: MessageCircle,
  },
  {
    href: "#produk",
    label: "Jelajahi Produk",
    Icon: Package,
  },
  {
  href: "#final-cta",
  label: "Cek Pesananmu",
  Icon: Search,
},
];

function BrandIntroduction() {
  const sectionRef = useRef<HTMLElement>(null);
  const visualRef = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;
      const experience = section.querySelector<HTMLElement>(
        "[data-brand-experience]"
      );
      const copy = section.querySelector<HTMLElement>(
        "[data-brand-copy]"
      );
      const headlineLines = gsap.utils.toArray<HTMLElement>(
        "[data-brand-line]",
        section
      );
      const description = section.querySelector<HTMLElement>(
        "[data-brand-description]"
      );
      const cta = section.querySelector<HTMLElement>(
        "[data-brand-cta]"
      );
      const visual = visualRef.current;
      const boxAssembly = section.querySelector<HTMLElement>(
        "[data-brand-box-assembly]"
      );
      const boxBase = section.querySelector<HTMLElement>(
        '[data-brand-box="base"]'
      );
      const boxBack = section.querySelector<HTMLElement>(
        '[data-brand-box="back"]'
      );
      const boxFront = section.querySelector<HTMLElement>(
        '[data-brand-box="front"]'
      );
      const boxLeft = section.querySelector<HTMLElement>(
        '[data-brand-box="left"]'
      );
      const boxRight = section.querySelector<HTMLElement>(
        '[data-brand-box="right"]'
      );
      const boxLid = section.querySelector<HTMLElement>(
        '[data-brand-box="lid"]'
      );
      const boxTuck = section.querySelector<HTMLElement>(
        '[data-brand-box="tuck"]'
      );
      const boxFlaps = gsap.utils.toArray<HTMLElement>(
        "[data-brand-box-flap]",
        section
      );
      const boxShadow = section.querySelector<HTMLElement>(
        "[data-brand-box-shadow]"
      );
      const story = section.querySelector<HTMLElement>(
        "[data-company-story]"
      );
      const storyHeading = section.querySelector<HTMLElement>(
        "[data-story-heading]"
      );
      const storyCopy = section.querySelector<HTMLElement>(
        "[data-story-copy]"
      );
      if (
        !experience ||
        !copy ||
        !headlineLines.length ||
        !description ||
        !cta ||
        !visual ||
        !boxAssembly ||
        !boxBase ||
        !boxBack ||
        !boxFront ||
        !boxLeft ||
        !boxRight ||
        !boxLid ||
        !boxTuck ||
        !story ||
        !storyHeading ||
        !storyCopy
      ) {
        console.warn(
          "BrandIntroduction: Required elements not found."
        );
        return;
      }
      const panels = [
        boxBack,
        boxFront,
        boxLeft,
        boxRight,
        boxLid,
        boxTuck,
        ...boxFlaps,
      ];
      gsap.set(panels, {
        rotationX: 0,
        rotationY: 0,
        rotationZ: 0,
        z: 0,
      });
      const media = gsap.matchMedia();
      media.add(
        {
          reduce: "(prefers-reduced-motion: reduce)",
          mobile: "(max-width: 767px)",
          desktop: "(min-width: 768px)",
        },
        (context) => {
          const {
            reduce,
            mobile,
          } = context.conditions as {
            reduce: boolean;
            mobile: boolean;
            desktop: boolean;
          };
          const storySplits: SplitText[] = [];
          const storyTimelines: gsap.core.Timeline[] = [];
          if (reduce) {
            gsap.set(
              [
                copy,
                headlineLines,
                description,
                cta,
                visual,
                boxAssembly,
                storyHeading,
                storyCopy,
              ],
              {
                autoAlpha: 1,
                y: 0,
              }
            );
            gsap.set(panels, {
              rotationX: 0,
              rotationY: 0,
              rotationZ: 0,
              z: 0,
            });
            return;
          }
          const entrance = gsap.timeline({
            scrollTrigger: {
              trigger: experience,
              start: "top 76%",
              toggleActions: "play none none reverse",
            },
          });
          entrance.fromTo(
            headlineLines,
            {
              yPercent: 112,
              autoAlpha: 0,
              immediateRender: false,
            },
            {
              yPercent: 0,
              autoAlpha: 1,
              duration: 0.95,
              stagger: 0.12,
              ease: "power4.out",
            },
            0
          );
          entrance.fromTo(
            description,
            {
              y: 24,
              autoAlpha: 0,
              immediateRender: false,
            },
            {
              y: 0,
              autoAlpha: 1,
              duration: 0.75,
              ease: "power3.out",
            },
            0.38
          );
          entrance.fromTo(
            cta,
            {
              y: 18,
              autoAlpha: 0,
              immediateRender: false,
            },
            {
              y: 0,
              autoAlpha: 1,
              duration: 0.7,
              ease: "power3.out",
            },
            0.5
          );
          entrance.fromTo(
            visual,
            {
              y: 22,
              scale: 0.96,
              autoAlpha: 0,
              immediateRender: false,
            },
            {
              y: 0,
              scale: 1,
              autoAlpha: 1,
              duration: 1.1,
              ease: "power3.out",
            },
            0.15
          );
          if (boxShadow) {
            entrance.fromTo(
              boxShadow,
              {
                scale: 0.78,
                autoAlpha: 0,
                immediateRender: false,
              },
              {
                scale: 1,
                autoAlpha: 1,
                duration: 1,
                ease: "power2.out",
              },
              0.22
            );
          }
          const folding = gsap.timeline({
            defaults: {
              ease: "none",
            },
            scrollTrigger: {
              trigger: experience,
              start: mobile ? "top bottom" : "top top",
              end: mobile ? "bottom top" : "bottom bottom",
              scrub: mobile ? 0.45 : 0.85,
              invalidateOnRefresh: true,
            },
          });
          folding.to(
            boxBack,
            {
              rotationX: 90,
              z: 1,
              duration: 0.18,
            },
            0.08
          );
          folding.to(
            boxFront,
            {
              rotationX: -90,
              z: 2,
              duration: 0.18,
            },
            0.20
          );
          folding
            .to(
              boxLeft,
              {
                rotationY: -90,
                z: 2,
                duration: 0.20,
              },
              0.34
            )
            .to(
              boxRight,
              {
                rotationY: 90,
                z: 2,
                duration: 0.20,
              },
              0.39
            );
          if (boxFlaps[0]) {
            folding.to(
              boxFlaps[0],
              {
                rotationY: -90,
                z: 4,
                duration: 0.16,
              },
              0.57
            );
          }
          if (boxFlaps[1]) {
            folding.to(
              boxFlaps[1],
              {
                rotationY: 90,
                z: 4,
                duration: 0.16,
              },
              0.61
            );
          }
          folding.to(
            boxLid,
            {
              rotationX: 90,
              z: 8,
              duration: 0.22,
            },
            0.76
          );
          folding.to(
            boxTuck,
            {
              rotationX: -90,
              z: 10,
              duration: 0.10,
            },
            0.94
          );
          folding.to(
            boxAssembly,
            {
              y: mobile ? -5 : -16,
              rotationX: mobile ? 10 : 15,
              rotationY: mobile ? -5 : -11,
              rotation: -2,
              scale: mobile ? 1.015 : 1.035,
              duration: 0.3,
            },
            0.72
          );
          if (boxShadow) {
            folding.to(
              boxShadow,
              {
                scaleX: 1.12,
                scaleY: 0.9,
                autoAlpha: 0.72,
                duration: 0.3,
              },
              0.72
            );
          }
          if (headlineLines[0]) {
            folding.to(
              headlineLines[0],
              {
                x: mobile ? -2 : -8,
              },
              0.05
            );
          }
          if (headlineLines[1]) {
            folding.to(
              headlineLines[1],
              {
                x: mobile ? 2 : 7,
              },
              0.1
            );
          }
          if (headlineLines[2]) {
            folding.to(
              headlineLines[2],
              {
                x: mobile ? 3 : 12,
              },
              0.15
            );
          }
          if (headlineLines[3]) {
            folding.to(
              headlineLines[3],
              {
                x: mobile ? -2 : -7,
              },
              0.2
            );
          }
          folding.to(
            copy,
            {
              y: mobile ? -3 : -14,
              duration: 0.45,
            },
            0.22
          );
          folding.to(
            visual,
            {
              autoAlpha: 0,
              y: mobile ? -12 : -28,
              scale: 0.96,
              duration: 0.10,
              ease: "power2.in",
            },
            0.90
          );
          const createStoryBlockReveal = (
            element: HTMLElement,
            delay = 0
          ) => {
            const split = SplitText.create(element, {
              type: "lines",
              linesClass: styles.brandStoryRevealLine,
              mask: "lines",
              autoSplit: true,
              onSplit(self) {
                const lineItems = self.lines.map((line) => {
                  const lineElement = line as HTMLElement;
                  const content = document.createElement("span");
                  content.className =
                    styles.brandStoryRevealContent;
                  const block = document.createElement("span");
                  block.className =
                    styles.brandStoryRevealBlock;
                  block.setAttribute("aria-hidden", "true");
                  while (lineElement.firstChild) {
                    content.appendChild(lineElement.firstChild);
                  }
                  lineElement.append(content, block);
                  gsap.set(content, {
                    autoAlpha: 0,
                  });
                  gsap.set(block, {
                    scaleX: 0,
                    transformOrigin: "left center",
                  });
                  return { content, block };
                });
                const timeline = gsap.timeline({
                  scrollTrigger: {
                    trigger: story,
                    start: "top 82%",
                    toggleActions: "play none none reverse",
                  },
                });
                lineItems.forEach(({ content, block }, index) => {
                  const position = delay + index * 0.12;
                  timeline
                    .to(
                      block,
                      {
                        scaleX: 1,
                        duration: 0.34,
                        ease: "power3.inOut",
                      },
                      position
                    )
                    .set(
                      content,
                      {
                        autoAlpha: 1,
                      },
                      position + 0.34
                    )
                    .set(
                      block,
                      {
                        transformOrigin: "right center",
                      },
                      position + 0.34
                    )
                    .to(
                      block,
                      {
                        scaleX: 0,
                        duration: 0.42,
                        ease: "power3.inOut",
                      },
                      position + 0.34
                    );
                });
                storyTimelines.push(timeline);
                return timeline;
              },
            });
            storySplits.push(split);
          };
          createStoryBlockReveal(storyHeading, 0);
          const storyParagraphs =
            storyCopy.querySelectorAll<HTMLElement>("p");
          storyParagraphs.forEach((paragraph, index) => {
            createStoryBlockReveal(
              paragraph,
              0.22 + index * 0.16
            );
          });
          return () => {
            storyTimelines.forEach((timeline) => {
              timeline.scrollTrigger?.kill();
              timeline.kill();
            });
            storySplits.forEach((split) => {
              split.revert();
            });
            [entrance, folding].forEach((timeline) => {
              timeline.scrollTrigger?.kill();
              timeline.kill();
            });
          };
        }
      );
      return () => media.revert();
    },
    {
      scope: sectionRef,
    }
  );
  const handleStoryClick = (
    event: MouseEvent<HTMLAnchorElement>
  ) => {
    event.preventDefault();
    document
      .getElementById("company-story")
      ?.scrollIntoView({
        behavior: window.matchMedia(
          "(prefers-reduced-motion: reduce)"
        ).matches
          ? "auto"
          : "smooth",
        block: "start",
      });
  };
  return (
    <section
      ref={sectionRef}
      id="brand-introduction"
      className={styles.brandSection}
      aria-labelledby="brand-intro-heading"
    >
      <div
        className={styles.brandExperience}
        data-brand-experience
      >
        <div className={styles.brandIntroHero}>
          <div className={styles.brandGrid}>
            <div
              className={styles.brandCopy}
              data-brand-copy
            >
              <h2
                id="brand-intro-heading"
                className={styles.brandHeadline}
              >
                <span className={styles.brandLineMask}>
                  <span data-brand-line>
                    More Than
                  </span>
                </span>
                <span className={styles.brandLineMask}>
                  <strong
                    data-brand-line
                    className={styles.brandHeadlineBold}
                  >
                    PACKAGING.
                  </strong>
                </span>
                <span className={styles.brandLineMask}>
                  <em
                    data-brand-line
                    className={styles.brandHeadlineItalic}
                  >
                    We Create
                  </em>
                </span>
                <span className={styles.brandLineMask}>
                  <strong
                    data-brand-line
                    className={styles.brandHeadlineAccent}
                  >
                    Possibilities.
                  </strong>
                </span>
              </h2>
              <p
                className={styles.brandDescription}
                data-brand-description
              >
                Bungkus Indonesia menghadirkan solusi
                kemasan untuk membantu bisnis menampilkan
                produk dengan lebih baik dan memperkuat
                karakter brand.
              </p>
              <a
                href="#company-story"
                className={styles.brandCta}
                data-brand-cta
                onClick={handleStoryClick}
                aria-label="Discover Our Story"
              >
                <ArrowUpRight
                  size={21}
                  strokeWidth={1.8}
                  aria-hidden="true"
                />
                <span>
                  Discover Our Story
                </span>
              </a>
            </div>

            <div
              ref={visualRef}
              className={styles.brandVisual}
              aria-label="3D packaging folding animation"
            >
              <div className={styles.brandVisualGlow} />
              <div
                className={styles.brandBoxAssembly}
                data-brand-box-assembly
              >
                <div
                  className={styles.brandBoxShadow}
                  data-brand-box-shadow
                />

                <div
                  className={`${styles.brandBoxPanel} ${styles.brandBoxBase}`}
                  data-brand-box="base"
                />

                <div
                  className={`${styles.brandBoxPanel} ${styles.brandBoxBack}`}
                  data-brand-box="back"
                >
                  <span className={styles.brandBoxScore} />
                  <div
                    className={styles.brandBoxLid}
                    data-brand-box="lid"
                  >
                    <div
                      className={styles.brandBoxTuck}
                      data-brand-box="tuck"
                    >
                      <span />
                    </div>
                  </div>
                </div>

                <div
                  className={`${styles.brandBoxPanel} ${styles.brandBoxFront}`}
                  data-brand-box="front"
                >
                  <span className={styles.brandBoxScore} />
                </div>

                <div
                  className={`${styles.brandBoxPanel} ${styles.brandBoxLeft}`}
                  data-brand-box="left"
                >
                  <span className={styles.brandBoxSideLine} />
                  <div
                    className={styles.brandBoxSideFlap}
                    data-brand-box-flap="left"
                  >
                    <span />
                  </div>
                </div>

                <div
                  className={`${styles.brandBoxPanel} ${styles.brandBoxRight}`}
                  data-brand-box="right"
                >
                  <span className={styles.brandBoxSideLine} />
                  <div
                    className={styles.brandBoxSideFlap}
                    data-brand-box-flap="right"
                  >
                    <span />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div
        id="company-story"
        data-company-story
        className={styles.brandStory}
      >
        <div className={styles.brandStoryGrid}>
          <h3
            className={styles.brandStoryHeading}
            data-story-heading
          >
            Every product has a story.
            <em className={styles.brandStoryItalic}>
              Let its packaging tell it.
            </em>
          </h3>
          <div
            className={styles.brandStoryCopy}
            data-story-copy
          >
            <p>
              Kami percaya bahwa kemasan merupakan
              bagian penting dari pengalaman sebuah
              produk. Ia menjadi salah satu hal pertama
              yang dilihat dan dikenali pelanggan.
            </p>
            <p>
              Karena itu, kami ingin membantu bisnis
              menemukan solusi kemasan yang sesuai
              dengan kebutuhan produk dan karakter
              brand mereka.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
type CharacterV1Props = {
  char: string;
  index: number;
  centerIndex: number;
  progress: MotionValue<number>;
  reducedMotion: boolean;
};
function CharacterV1({
  char,
  index,
  centerIndex,
  progress,
  reducedMotion,
}: CharacterV1Props) {
  const distance = index - centerIndex;
  const x = useTransform(
    progress,
    [0, 0.62, 1],
    [distance * 34, 0, 0]
  );
  const rotateX = useTransform(
    progress,
    [0, 0.62, 1],
    [distance * 5, 0, 0]
  );
  const rotateY = useTransform(
    progress,
    [0, 0.62, 1],
    [distance * -2.5, 0, 0]
  );
  const opacity = useTransform(
    progress,
    [0, 0.25, 0.62, 1],
    [0.55, 0.85, 1, 1]
  );
  return (
    <motion.span
      className={styles.statsCharacter}
      style={
        reducedMotion
          ? undefined
          : {
              x,
              rotateX,
              rotateY,
              opacity,
            }
      }
      aria-hidden="true"
    >
      {char === " " ? "\u00A0" : char}
    </motion.span>
  );
}
type IconCharacterProps = {
  Icon: LucideIcon;
  index: number;
  centerIndex: number;
  progress: MotionValue<number>;
  reducedMotion: boolean;
};
function CharacterV3({
  Icon,
  index,
  centerIndex,
  progress,
  reducedMotion,
}: IconCharacterProps) {
  const distance = index - centerIndex;
  const x = useTransform(
    progress,
    [0, 0.65, 1],
    [distance * 82, 0, 0]
  );
  const y = useTransform(
    progress,
    [0, 0.65, 1],
    [Math.abs(distance) * 22, 0, 0]
  );
  const rotateX = useTransform(
    progress,
    [0, 0.65, 1],
    [distance * -13, 0, 0]
  );
  const rotateY = useTransform(
    progress,
    [0, 0.65, 1],
    [distance * 38, 0, 0]
  );
  const scale = useTransform(
    progress,
    [0, 0.65, 1],
    [0.68, 1, 1]
  );
  const opacity = useTransform(
    progress,
    [0, 0.35, 0.65, 1],
    [0.25, 0.75, 1, 1]
  );
  return (
    <motion.div
      className={styles.statsIcon}
      style={
        reducedMotion
          ? undefined
          : {
              x,
              y,
              rotateX,
              rotateY,
              scale,
              opacity,
            }
      }
      aria-hidden="true"
    >
      <Icon strokeWidth={1.35} />
    </motion.div>
  );
}
type StatsMetricProps = {
  eyebrow: string;
  label: string;
  target: number;
  suffix: string;
  index: number;
  progress: MotionValue<number>;
  reducedMotion: boolean;
};
function StatsMetric({
  eyebrow,
  label,
  target,
  suffix,
  index,
  progress,
  reducedMotion,
}: StatsMetricProps) {
  const revealStart = 0.38 + index * 0.045;
  const count = useTransform(
    progress,
    [revealStart, revealStart + 0.38],
    [0, target]
  );
  const y = useTransform(
    progress,
    [revealStart, revealStart + 0.2],
    [28, 0]
  );
  const opacity = useTransform(
    progress,
    [revealStart, revealStart + 0.16],
    [0, 1]
  );
  const [displayValue, setDisplayValue] = useState(
    reducedMotion ? target : 0
  );
  useEffect(() => {
    if (reducedMotion) {
      setDisplayValue(target);
      return;
    }
    setDisplayValue(Math.round(count.get()));
    return count.on("change", (latest) => {
      setDisplayValue(Math.round(latest));
    });
  }, [count, reducedMotion, target]);
  return (
    <motion.article
      className={styles.statsMetric}
      style={
        reducedMotion
          ? undefined
          : {
              y,
              opacity,
            }
      }
    >
      <p className={styles.statsMetricEyebrow}>
        {eyebrow}
      </p>
      <div className={styles.statsMetricNumber}>
        <span>
          {displayValue.toLocaleString("id-ID")}
        </span>
        <span className={styles.statsMetricSuffix}>
          {suffix}
        </span>
      </div>
      <p className={styles.statsMetricLabel}>
        {label}
      </p>
    </motion.article>
  );
}
function Bracket({
  className,
}: {
  className: string;
}) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 27 78"
      className={className}
      aria-hidden="true"
    >
      <path
        fill="currentColor"
        d="M26.52 77.21h-5.75c-6.83 0-12.38-5.56-12.38-12.38V48.38C8.39 43.76 4.63 40 .01 40v-4c4.62 0 8.38-3.76 8.38-8.38V12.4C8.38 5.56 13.94 0 20.77 0h5.75v4h-5.75c-4.62 0-8.38 3.76-8.38 8.38V27.6c0 4.34-2.25 8.17-5.64 10.38 3.39 2.21 5.64 6.04 5.64 10.38v16.45c0 4.62 3.76 8.38 8.38 8.38h5.75v4.02Z"
      />
    </svg>
  );
}
const STATISTICS_ICONS: LucideIcon[] = [
  Package,
  Boxes,
  Factory,
  Truck,
  Coffee,
  ShoppingBag,
];
const COMPANY_METRICS = [
  {
    eyebrow: "PARTNERSHIP",
    target: 100,
    suffix: "+",
    label: "Brand Bermitra",
  },
  {
    eyebrow: "PRODUCTION",
    target: 10,
    suffix: "Juta+",
    label: "Kapasitas Produksi Bulanan",
  },
  {
    eyebrow: "EXPERIENCE",
    target: 11,
    suffix: "+",
    label: "Pengalaman Manufaktur",
  },
  {
    eyebrow: "SPECIFICATIONS",
    target: 50,
    suffix: "+",
    label: "Varian Spesifikasi",
  },
];
function CompanyStatistics() {
  const textSectionRef = useRef<HTMLDivElement>(null);
  const metricsSectionRef = useRef<HTMLDivElement>(null);
  const reducedMotion = Boolean(useReducedMotion());
  const { scrollYProgress: textProgress } = useScroll({
    target: textSectionRef,
    offset: ["start start", "end end"],
  });
  const { scrollYProgress: metricsProgress } = useScroll({
    target: metricsSectionRef,
    offset: ["start start", "end end"],
  });
  const headline = "lebih dari kemasan";
  const headlineCharacters = Array.from(headline);
  const headlineCenterIndex = Math.floor(
    headlineCharacters.length / 2
  );
  const iconCenterIndex = Math.floor(
    STATISTICS_ICONS.length / 2
  );
  return (
    <section
      id="company-statistics"
      className={styles.statsSection}
      aria-label="Statistik perusahaan Bungkus Indonesia"
    >
      <div
        ref={textSectionRef}
        className={styles.statsScroll}
      >
        <div
          className={`${styles.statsStage} ${styles.statsStageText}`}
        >
          <h2
            id="stats-heading"
            className={styles.statsText}
            aria-label="Lebih dari kemasan"
          >
            {headlineCharacters.map((char, index) => (
              <CharacterV1
                key={`${index}-${char}`}
                char={char}
                index={index}
                centerIndex={headlineCenterIndex}
                progress={textProgress}
                reducedMotion={reducedMotion}
              />
            ))}
          </h2>
        </div>
      </div>

      <div
        ref={metricsSectionRef}
        className={styles.statsScroll}
      >
        <div
          className={`${styles.statsStage} ${styles.statsStageMetrics}`}
        >
          <p className={styles.statsPrompt}>
            <Bracket className={styles.statsBracket} />
            <span>
              Dari produksi hingga distribusi
            </span>
            <Bracket
              className={`${styles.statsBracket} ${styles.statsBracketReverse}`}
            />
          </p>
          <div className={styles.statsIconRow}>
            {STATISTICS_ICONS.map((Icon, index) => (
              <CharacterV3
                key={`icon-v3-${index}`}
                Icon={Icon}
                index={index}
                centerIndex={iconCenterIndex}
                progress={metricsProgress}
                reducedMotion={reducedMotion}
              />
            ))}
          </div>
          <div className={styles.statsMetrics}>
            {COMPANY_METRICS.map((metric, index) => (
              <StatsMetric
                key={metric.eyebrow}
                eyebrow={metric.eyebrow}
                target={metric.target}
                suffix={metric.suffix}
                label={metric.label}
                index={index}
                progress={metricsProgress}
                reducedMotion={reducedMotion}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}



function ProductShowcase() {
  const outerRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const wrappersRef = useRef<(HTMLDivElement | null)[]>([]);
  const visualsRef = useRef<(HTMLElement | null)[]>([]);

  // Product image lightbox
  const [selectedProduct, setSelectedProduct] =
    useState<(typeof PRODUCTS)[number] | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!selectedProduct) return;

    const previousOverflow = document.body.style.overflow;
    const previousActiveElement =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    document.body.style.overflow = "hidden";

    const focusFrame = window.requestAnimationFrame(() => {
      closeButtonRef.current?.focus();
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelectedProduct(null);
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      window.cancelAnimationFrame(focusFrame);
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
      previousActiveElement?.focus();
    };
  }, [selectedProduct]);

  useGSAP(
    () => {
      const outer = outerRef.current;
      const stage = stageRef.current;
      const track = trackRef.current;
      const heading = headingRef.current;
      const header = outer?.querySelector<HTMLElement>(
        "[data-product-showcase-header]"
      );
      const scrollLabel = outer?.querySelector<HTMLElement>(
        "[data-scroll-label]"
      );

      if (!outer || !stage || !track || !heading || !header) return;

      // The first 72% of the scroll is the horizontal product journey.
      // The final 28% transforms the same cards into the circular gallery.
      const HORIZONTAL_PHASE = 0.72;
      const FINALE_PHASE = 1 - HORIZONTAL_PHASE;

      const getTravel = () =>
        Math.max(track.scrollWidth - stage.clientWidth, 0);

      const getTotalScrollDistance = () => {
        const travel = getTravel();
        return travel > 0 ? travel / HORIZONTAL_PHASE : stage.clientHeight;
      };

      const updateSectionHeight = () => {
        const stageHeight = stage.offsetHeight || window.innerHeight;
        outer.style.height = `${Math.ceil(
          stageHeight + getTotalScrollDistance()
        )}px`;
      };

      updateSectionHeight();

      let resizeFrame = 0;
      const scheduleRefresh = () => {
        if (resizeFrame) window.cancelAnimationFrame(resizeFrame);
        resizeFrame = window.requestAnimationFrame(() => {
          updateSectionHeight();
          ScrollTrigger.refresh();
        });
      };

      const resizeObserver =
        typeof ResizeObserver !== "undefined"
          ? new ResizeObserver(scheduleRefresh)
          : null;

      if (resizeObserver) {
        resizeObserver.observe(track);
        resizeObserver.observe(stage);
      } else {
        window.addEventListener("resize", scheduleRefresh, {
          passive: true,
        });
      }

      const media = gsap.matchMedia();

      media.add(
        {
          reduce: "(prefers-reduced-motion: reduce)",
          mobile: "(max-width: 639px)",
          tablet: "(min-width: 640px) and (max-width: 1024px)",
          desktop: "(min-width: 1025px)",
        },
        (context) => {
          const { reduce, mobile, tablet } =
            context.conditions as {
              reduce: boolean;
              mobile: boolean;
              tablet: boolean;
              desktop: boolean;
            };

          const revealSplits: SplitText[] = [];
          const revealTimelines: gsap.core.Timeline[] = [];

          const createTextReveal = (
            element: HTMLElement,
            delay = 0
          ) => {
            const split = SplitText.create(element, {
              type: "lines",
              linesClass: styles.productShowcaseRevealLine,
              mask: "lines",
              autoSplit: true,
              onSplit(self) {
                const lineItems = self.lines.map((line) => {
                  const lineElement = line as HTMLElement;
                  const content = document.createElement("span");
                  content.className = styles.productShowcaseRevealContent;
                  const block = document.createElement("span");
                  block.className = styles.productShowcaseRevealBlock;
                  block.setAttribute("aria-hidden", "true");

                  while (lineElement.firstChild) {
                    content.appendChild(lineElement.firstChild);
                  }
                  lineElement.append(content, block);

                  gsap.set(content, { autoAlpha: 0 });
                  gsap.set(block, {
                    scaleX: 0,
                    transformOrigin: "left center",
                  });

                  return { content, block };
                });

                const timeline = gsap.timeline({
                  scrollTrigger: {
                    trigger: outer,
                    start: "top 82%",
                    end: "bottom 18%",
                    toggleActions: "play reverse play reverse",
                  },
                });

                lineItems.forEach(({ content, block }, index) => {
                  const position = delay + index * 0.09;
                  timeline
                    .to(
                      block,
                      {
                        scaleX: 1,
                        duration: 0.34,
                        ease: "power3.inOut",
                      },
                      position
                    )
                    .set(content, { autoAlpha: 1 }, position + 0.34)
                    .set(
                      block,
                      { transformOrigin: "right center" },
                      position + 0.34
                    )
                    .to(
                      block,
                      {
                        scaleX: 0,
                        duration: 0.41,
                        ease: "power3.inOut",
                      },
                      position + 0.34
                    );
                });

                revealTimelines.push(timeline);
                return timeline;
              },
            });

            revealSplits.push(split);
          };

          if (reduce) {
            gsap.set(heading, { autoAlpha: 1, y: 0 });
          } else {
            createTextReveal(heading, 0.12);
          }

          const cards = PRODUCTS.map((product, index) => ({
            product,
            index,
            wrapper: wrappersRef.current[index],
            visual: visualsRef.current[index],
          })).filter(
            (
              card
            ): card is {
              product: (typeof PRODUCTS)[number];
              index: number;
              wrapper: HTMLDivElement;
              visual: HTMLElement;
            } => Boolean(card.wrapper && card.visual)
          );

          if (!cards.length) return;

          gsap.set(stage, {
            perspective: reduce ? "4800px" : "1400px",
          });
          gsap.set(track, { x: 0 });
          gsap.set(
            cards.map((card) => card.wrapper),
            {
              x: 0,
              y: 0,
              scale: 1,
              rotation: 0,
              transformOrigin: "center center",
            }
          );
          gsap.set(
            cards.map((card) => card.visual),
            {
              rotateX: 0,
              rotateY: 0,
              rotation: 0,
              y: 0,
              scale: 1,
              autoAlpha: 1,
              transformOrigin: "center center",
            }
          );

          const getCircleMetrics = (wrapper: HTMLDivElement) => {
            const width = stage.clientWidth;
            const height = stage.clientHeight;
            const total = cards.length;
            const radiusX = width * (mobile ? 0.38 : tablet ? 0.37 : 0.35);
            const radiusY = height * (mobile ? 0.30 : tablet ? 0.27 : 0.27);
            const centerY = height * (mobile ? 0.60 : tablet ? 0.59 : 0.57);
            const baseScale = mobile ? 0.25 : tablet ? 0.40 : 0.55;
            const chord =
              total > 1
                ? 2 * radiusX * Math.sin(Math.PI / total)
                : radiusX * 2;
            const fitScale =
              (chord * 0.86) / Math.max(wrapper.offsetWidth, 1);

            return {
              radiusX,
              radiusY,
              centerY,
              scale: Math.min(baseScale, fitScale),
            };
          };

          const getCirclePosition = (
            wrapper: HTMLDivElement,
            index: number
          ) => {
            const total = cards.length;
            const angle =
              (index / total) * Math.PI * 2 - Math.PI / 2;
            const metrics = getCircleMetrics(wrapper);
            const travel = getTravel();

            const targetCenterX =
              stage.clientWidth / 2 +
              metrics.radiusX * Math.cos(angle);
            const targetCenterY =
              metrics.centerY + metrics.radiusY * Math.sin(angle);

            // offsetLeft/offsetTop are layout coordinates and do not include
            // GSAP transforms, so recalculation stays reliable on resize.
            const baseCenterX =
              track.offsetLeft +
              wrapper.offsetLeft +
              wrapper.offsetWidth / 2;
            const baseCenterY =
              track.offsetTop +
              wrapper.offsetTop +
              wrapper.offsetHeight / 2;
            const currentCenterX = baseCenterX - travel;
            const zIndex =
              30 + Math.round((Math.sin(angle) + 1) * 20);

            return {
              x: targetCenterX - currentCenterX,
              y: targetCenterY - baseCenterY,
              scale: metrics.scale,
              zIndex,
            };
          };

          const getHeaderOffset = () => {
            const centerY =
              stage.clientHeight * (mobile ? 0.60 : tablet ? 0.59 : 0.57);
            return centerY - (header.offsetTop + header.offsetHeight / 2);
          };

          const circleReadyClass = styles.productShowcaseCircleReady;

          const master = gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: outer,
              start: "top top",
              end: () => `+=${Math.max(getTotalScrollDistance(), 1)}`,
              scrub: reduce ? true : 1.2,
              invalidateOnRefresh: true,
              onUpdate: (self) => {
                const circleReady = self.progress >= 0.995;
                outer.classList.toggle(circleReadyClass, circleReady);
                outer.dataset.layout = circleReady ? "circle" : "scroll";
                if (scrollLabel) {
                  scrollLabel.textContent = circleReady
                    ? "HOVER TO EXPLORE"
                    : "SCROLL TO EXPLORE";
                }
              },
            },
          });

          // PHASE 1 — smooth horizontal travel.
          master.to(
            track,
            {
              x: () => -getTravel(),
              duration: HORIZONTAL_PHASE,
              ease: "none",
            },
            0
          );

          // Each card gets a restrained entrance and exit as it crosses the
          // viewport. No extreme 3D angles, so the artwork never looks folded.
          cards.forEach(({ wrapper, visual, index }) => {
            const rect = wrapper.getBoundingClientRect();
            const travel = getTravel();
            const startDistance = gsap.utils.clamp(
              0,
              travel,
              rect.left - stage.clientWidth
            );
            const endDistance = gsap.utils.clamp(0, travel, rect.right);
            const rawStartAt =
              travel > 0
                ? (startDistance / travel) * HORIZONTAL_PHASE
                : 0;
            const rawEndAt =
              travel > 0
                ? (endDistance / travel) * HORIZONTAL_PHASE
                : HORIZONTAL_PHASE;
            // Keep every individual-card tween inside phase 1. This prevents
            // it from competing with the circle transition at the phase seam.
            const startAt = Math.min(rawStartAt, HORIZONTAL_PHASE - 0.04);
            const endAt = Math.min(
              Math.max(rawEndAt, startAt + 0.04),
              HORIZONTAL_PHASE
            );
            const cardDuration = endAt - startAt;
            const entranceDuration = cardDuration * 0.58;
            const entranceTilt = reduce ? 0 : index % 2 === 0 ? -7 : 7;
            const exitTilt = reduce ? 0 : index % 2 === 0 ? 4 : -4;

            master.fromTo(
              visual,
              {
                rotateY: entranceTilt,
                rotateX: reduce ? 0 : 1.5,
                y: reduce ? 0 : 14,
                scale: 0.975,
                autoAlpha: 0.62,
                immediateRender: false,
              },
              {
                rotateY: 0,
                rotateX: 0,
                y: 0,
                scale: 1,
                autoAlpha: 1,
                duration: entranceDuration,
                ease: "none",
              },
              startAt
            );

            master.to(
              visual,
              {
                rotateY: exitTilt,
                rotateX: 0,
                y: reduce ? 0 : -5,
                scale: 0.995,
                autoAlpha: 1,
                duration: Math.max(cardDuration - entranceDuration, 0.02),
                ease: "none",
              },
              startAt + entranceDuration
            );
          });

          // PHASE 2 — the same cards gather into a balanced circular gallery.
          // Cards stay upright; the 3D flip is reserved for hover after the
          // ring has fully settled.
          cards.forEach(({ wrapper, visual, index }) => {
            const getTarget = () => getCirclePosition(wrapper, index);

            master.to(
              wrapper,
              {
                x: () => getTarget().x,
                y: () => getTarget().y,
                scale: () => getTarget().scale,
                rotation: 0,
                zIndex: () => getTarget().zIndex,
                duration: FINALE_PHASE,
                ease: "power2.inOut",
              },
              HORIZONTAL_PHASE
            );

            master.to(
              visual,
              {
                rotateX: 0,
                rotateY: 0,
                rotation: 0,
                y: 0,
                scale: 1,
                autoAlpha: 1,
                duration: FINALE_PHASE,
                ease: "power2.inOut",
              },
              HORIZONTAL_PHASE
            );
          });

          // Bring the headline into the centre of the finished ring, matching
          // the composition of the circular gallery reference.
          master.to(
            header,
            {
              y: getHeaderOffset,
              scale: mobile ? 0.56 : tablet ? 0.50 : 0.45,
              transformOrigin: "50% 50%",
              duration: FINALE_PHASE,
              ease: "power2.inOut",
            },
            HORIZONTAL_PHASE
          );

          ScrollTrigger.refresh();

          return () => {
            master.scrollTrigger?.kill();
            master.kill();

            revealTimelines.forEach((timeline) => {
              timeline.scrollTrigger?.kill();
              timeline.kill();
            });
            revealSplits.forEach((split) => split.revert());
          };
        }
      );

      return () => {
        media.revert();
        resizeObserver?.disconnect();
        if (resizeFrame) window.cancelAnimationFrame(resizeFrame);

        if (!resizeObserver) {
          window.removeEventListener("resize", scheduleRefresh);
        }

        outer.style.removeProperty("height");
        outer.classList.remove(styles.productShowcaseCircleReady);
        delete outer.dataset.layout;
      };
    },
    { scope: outerRef }
  );

  return (
    <>
      <section
        ref={outerRef}
        id="produk"
        className={styles.productShowcase}
        aria-labelledby="product-showcase-heading"
        data-layout="scroll"
      >
        <div
          ref={stageRef}
          className={styles.productShowcaseStage}
        >
          <header
            className={styles.productShowcaseHeader}
            data-product-showcase-header
          >
            <h2
              ref={headingRef}
              id="product-showcase-heading"
              className={styles.productShowcaseHeading}
            >
              <span>TEMUKAN KEMASAN UNTUK</span>
              <em>SETIAP CERITA.</em>
            </h2>
          </header>

          <div
            ref={trackRef}
            className={styles.productShowcaseTrack}
            role="list"
            aria-label="Koleksi produk kemasan"
          >
            {PRODUCTS.map((product, index) => (
              <div
                key={product.file}
                ref={(element) => {
                  wrappersRef.current[index] = element;
                }}
                className={styles.productShowcaseItem}
                role="listitem"
              >
                <article
                  ref={(element) => {
                    visualsRef.current[index] = element;
                  }}
                  className={styles.productShowcaseVisual}
                  aria-label={`${product.title}: ${product.description}`}
                >
                  <div className={styles.productShowcaseFlipInner}>
                    {/* FRONT — product photo, name, and description */}
                    <div
                      className={`${styles.productShowcaseFace} ${styles.productShowcaseFront}`}
                    >
                      <div className={styles.productShowcaseMedia}>
                        <button
                          type="button"
                          className={styles.productShowcaseImageTrigger}
                          onClick={() => setSelectedProduct(product)}
                          aria-label={`Perbesar foto ${product.title}`}
                          aria-haspopup="dialog"
                        >
                          <Image
                            src={`/images/hero/products/${product.file}`}
                            alt={product.title}
                            fill
                            sizes="(max-width: 639px) 78vw, (max-width: 1024px) 52vw, 36vw"
                            draggable={false}
                            className={styles.productShowcaseImage}
                          />
                          <span
                            className={styles.productShowcaseImageOverlay}
                            aria-hidden="true"
                          />
                        </button>
                      </div>

                      <div className={styles.productShowcaseInfo}>
                        <div className={styles.productShowcaseInfoText}>
                          <h3 className={styles.productShowcaseTitle}>
                            {product.title}
                          </h3>
                          <p className={styles.productShowcaseCardDescription}>
                            {product.description}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* BACK — flips in only after the circular layout settles */}
                    <button
                      type="button"
                      className={`${styles.productShowcaseFace} ${styles.productShowcaseBack}`}
                      onClick={() => setSelectedProduct(product)}
                      aria-label={`Lihat foto ${product.title}`}
                      tabIndex={-1}
                    >
                      <span className={styles.productShowcaseBackContent}>
                        <span className={styles.productShowcaseBackTitle}>
                          {product.title}
                        </span>
                        <span className={styles.productShowcaseBackDescription}>
                          {product.description}
                        </span>
                      </span>
                    </button>
                  </div>
                </article>
              </div>
            ))}
          </div>

          <div className={styles.productShowcaseScrollHint}>
            <span data-scroll-label>SCROLL TO EXPLORE</span>
            <span className={styles.productShowcaseScrollLine} />
          </div>
        </div>
      </section>

      {selectedProduct &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className={styles.productLightboxBackdrop}
            role="presentation"
            onClick={() => setSelectedProduct(null)}
          >
            <div
              className={styles.productLightboxDialog}
              role="dialog"
              aria-modal="true"
              aria-labelledby="product-lightbox-title"
              onClick={(event) => event.stopPropagation()}
            >
              <button
                ref={closeButtonRef}
                type="button"
                className={styles.productLightboxClose}
                onClick={() => setSelectedProduct(null)}
                aria-label="Tutup gambar produk"
              >
                ×
              </button>

              <div className={styles.productLightboxMedia}>
                <Image
                  src={`/images/hero/products/${selectedProduct.file}`}
                  alt={selectedProduct.title}
                  fill
                  sizes="(max-width: 680px) 90vw, 65vw"
                  className={styles.productLightboxImage}
                  priority
                />
              </div>

              <div className={styles.productLightboxDetails}>
                <h3
                  id="product-lightbox-title"
                  className={styles.productLightboxTitle}
                >
                  {selectedProduct.title}
                </h3>
                <p className={styles.productLightboxDescription}>
                  {selectedProduct.description}
                </p>
                <span className={styles.productLightboxHint}>
                  Klik di luar gambar atau tekan ESC untuk menutup
                </span>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
const CAPABILITY_STEPS = [
  {
    title: "Packaging Design",
    description:
      "Kami merancang struktur dan tampilan kemasan agar selaras dengan karakter merek, kebutuhan produk, dan pengalaman pengguna.",
    image: "/images/Packaging_Design.jpg",
    alt: "Peralatan dan bahan untuk proses perancangan kemasan",
    objectPosition: "center center",
  },
  {
    title: "Material Selection",
    description:
      "Kami memilih material berdasarkan karakter produk, kebutuhan perlindungan, serta efisiensi proses produksi.",
    image: "/images/material_selection.jpg",
    alt: "Berbagai gelas plastik sebagai contoh material kemasan",
    objectPosition: "center center",
  },
  {
    title: "Printing & Finishing",
    description:
      "Kami mengelola proses cetak dan finishing untuk menjaga ketajaman warna, detail desain, dan konsistensi hasil akhir.",
    image: "/images/printing_finishing.jpg",
    alt: "Mesin cetak untuk proses printing dan finishing",
    objectPosition: "center center",
  },
  {
    title: "Production & Quality Control",
    description:
      "Kami memastikan proses produksi dan pemeriksaan kualitas berjalan sesuai spesifikasi agar kemasan siap digunakan.",
    image: "/images/Production_%26_Quality%20Control.jpg",
    alt: "Proses penyegelan dan pemeriksaan kemasan kardus",
    objectPosition: "center center",
  },
] as const;

function OurCapabilities() {
  const sectionRef = useRef<HTMLElement>(null);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const stackRef = useRef<HTMLDivElement>(null);
  const introScrollRef = useRef<HTMLDivElement>(null);

const reducedMotion = Boolean(useReducedMotion());

const { scrollYProgress: titleProgress } = useScroll({
  target: introScrollRef,
  offset: ["start start", "end end"],
});

const capabilityTitle = Array.from("KAPABILITAS KAMI");

const capabilityTitleCenter = Math.floor(
  capabilityTitle.length / 2
);

  useGSAP(
    () => {
      const scrollArea = scrollAreaRef.current;
      const stack = stackRef.current;

      if (!scrollArea || !stack) return;

      const cards = gsap.utils.toArray<HTMLElement>(
        "[data-capability-card]",
        stack
      );

      if (!cards.length) return;

      // Hormati pengaturan reduced motion pengguna.
      if (
        window.matchMedia(
          "(prefers-reduced-motion: reduce)"
        ).matches
      ) {
        gsap.set(cards, {
          clearProps: "all",
        });
        return;
      }

      // Kartu pertama berada paling depan.
      // Kartu berikutnya terlihat sedikit di belakang.
      gsap.set(cards, {
        autoAlpha: 1,
        y: (index) => index * 14,
        scale: (index) => 1 - index * 0.018,
        zIndex: (index) => cards.length - index,
        transformOrigin: "center center",
        force3D: true,
      });

      // Animasi mengikuti posisi scroll.
      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: scrollArea,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.8,
          invalidateOnRefresh: true,
        },
      });

      cards.forEach((card, index) => {
        const nextCard = cards[index + 1];

        if (!nextCard) return;

        // Kartu aktif bergerak ke atas dan menghilang.
        timeline.to(
          card,
          {
            yPercent: -125,
            autoAlpha: 0,
            scale: 0.96,
            duration: 1,
            ease: "none",
          },
          index
        );

        // Kartu berikutnya naik ke posisi utama.
        timeline.fromTo(
          nextCard,
          {
            y: 72,
            scale: 0.985,
            autoAlpha: 1,
          },
          {
            y: 0,
            scale: 1,
            autoAlpha: 1,
            duration: 1,
            ease: "none",
          },
          index
        );
      });

      ScrollTrigger.refresh();

      return () => {
        timeline.scrollTrigger?.kill();
        timeline.kill();

        gsap.set(cards, {
          clearProps: "all",
        });
      };
    },
    {
      scope: sectionRef,
    }
  );

  return (
    <section
      ref={sectionRef}
      id="our-capabilities"
      className={styles.capabilitiesSection}
      aria-label="Kapabilitas Kami" 
    >
      <div
  ref={introScrollRef}
  className={styles.capabilitiesIntroScroll}
>
  <header className={styles.capabilitiesIntro}>
    <h2
      className={styles.capabilitiesHeading}
      aria-label="Kapabilitas Kami"
    >
      {capabilityTitle.map((char, index) => (
        <CharacterV1
          key={`${index}-${char}`}
          char={char}
          index={index}
          centerIndex={capabilityTitleCenter}
          progress={titleProgress}
          reducedMotion={reducedMotion}
        />
      ))}
    </h2>
  </header>
</div>
      

      {/* Area scroll empat kartu */}
      <div
        ref={scrollAreaRef}
        className={styles.capabilitiesScrollArea}
        data-capabilities-scroll
      >
        <div className={styles.capabilitiesStage}>
          <div
            ref={stackRef}
            className={styles.capabilitiesStack}
          >
            {CAPABILITY_STEPS.map((step, index) => (
              <article
                key={step.title}
                className={styles.capabilitiesCard}
                data-capability-card
                style={{
                  zIndex: CAPABILITY_STEPS.length - index,
                }}
              >
                <div className={styles.capabilitiesCardMedia}>
                  <Image
                    src={step.image}
                    alt={step.alt}
                    fill
                    sizes="(max-width: 767px) 92vw, (max-width: 1100px) 58vw, 760px"
                    priority={index === 0}
                    draggable={false}
                    className={styles.capabilitiesCardImage}
                    style={{
                      objectPosition: step.objectPosition,
                    }}
                  />
                </div>

                <div className={styles.capabilitiesCardContent}>
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}



// Isi nama dan jabatan sesuai bagan organisasi.
// Tambahkan foto anggota ke public/images/team/ lalu isi image,
// misalnya: image: "/images/team/team-01.jpg".
const TEAM_MEMBERS = Array.from({ length: 18 }, (_, index) => {
  const number = String(index + 1).padStart(2, "0");

  return {
    id: `team-${number}`,
    number,
    name: `Nama Anggota ${number}`,
    role: "Jabatan",
    image: null as string | null,
  };
});

// Logo partner menggunakan file lokal dari public/images/clients/.
const PARTNER_LOGOS = Array.from({ length: 10 }, (_, index) => {
  const number = index + 1;

  return {
    id: `partner-${number}`,
    src: `/images/clients/logo${number}.png`,
    alt: `Logo partner ${number}`,
  };
});

function MeetOurTeam() {
  const renderTeamGroup = (duplicate = false) => (
    <div
      className={styles.teamMarqueeGroup}
      aria-hidden={duplicate ? true : undefined}
      role="list"
    >
      {TEAM_MEMBERS.map((member) => (
        <article
          key={`${duplicate ? "copy" : "main"}-${member.id}`}
          className={styles.teamCard}
          role="listitem"
        >
          <div className={styles.teamPortrait}>
            {member.image ? (
              <Image
                src={member.image}
                alt={`${member.name}, ${member.role}`}
                fill
                sizes="(max-width: 767px) 78vw, (max-width: 1200px) 34vw, 310px"
                className={styles.teamPortraitImage}
              />
            ) : (
              <div
                className={styles.teamPortraitPlaceholder}
                aria-hidden="true"
              >
                <span className={styles.teamPortraitWatermark}>
                  {member.number}
                </span>
                <span className={styles.teamPortraitSilhouette} />      
              </div>
            )}

            <div className={styles.teamPortraitShade} />

            <div className={styles.teamCardCopy}>
              <h3>{member.name}</h3>
              <p>{member.role}</p>
            </div>
          </div>
        </article>
      ))}
    </div>
  );

  return (
    <section
      id="meet-our-team"
      className={styles.teamSection}
      aria-labelledby="team-heading"
    >
      <header className={styles.teamHeader}>
        

        <h2 id="team-heading" className={styles.teamHeading}>
          Meet Our <em>Team.</em>
        </h2>

        <p className={styles.teamDescription}>
          Orang-orang di balik setiap proses, ide, dan solusi kemasan
          Bungkus Indonesia.
        </p>
      </header>

      <div className={styles.teamMarqueeViewport}>
        <div className={styles.teamMarqueeTrack}>
          {renderTeamGroup()}
          {renderTeamGroup(true)}
        </div>
      </div>
    </section>
  );
}

function OurPartners() {
  const renderLogoGroup = (reverse = false, duplicate = false) => {
    const logos = reverse
      ? [...PARTNER_LOGOS].reverse()
      : PARTNER_LOGOS;

    return (
      <div
        className={styles.partnersMarqueeGroup}
        aria-hidden={duplicate ? true : undefined}
      >
        {logos.map((logo) => (
          <div
            key={`${duplicate ? "copy" : "main"}-${logo.id}`}
            className={styles.partnerLogoItem}
          >
            <Image
              src={logo.src}
              alt={duplicate ? "" : logo.alt}
              fill
              sizes="(max-width: 767px) 150px, (max-width: 1200px) 190px, 230px"
              className={styles.partnerLogoImage}
            />
          </div>
        ))}
      </div>
    );
  };

  return (
    <section
      id="our-partners"
      className={styles.partnersSection}
      aria-labelledby="partners-heading"
    >
      <header className={styles.partnersHeader}>

        <h2 id="partners-heading" className={styles.partnersHeading}>
          Our <em>Partners.</em>
        </h2>

        <p className={styles.partnersDescription}>
          Terima kasih kepada para brand dan mitra yang telah mempercayakan
          kebutuhan kemasannya kepada Bungkus Indonesia.
        </p>
      </header>

      <div className={styles.partnersMarqueeStack}>
        <div
          className={styles.partnersMarqueeViewport}
          role="group"
          aria-label="Logo partner bergerak ke kiri"
        >
          <div className={`${styles.partnersMarqueeTrack} ${styles.partnersTrackLeft}`}>
            {renderLogoGroup()}
            {renderLogoGroup(false, true)}
          </div>
        </div>

        <div
          className={styles.partnersMarqueeViewport}
          role="group"
          aria-label="Logo partner bergerak ke kanan"
        >
          <div className={`${styles.partnersMarqueeTrack} ${styles.partnersTrackRight}`}>
            {renderLogoGroup(true)}
            {renderLogoGroup(true, true)}
          </div>
        </div>
      </div>
    </section>
  );
}

// =============================================
// CLIENT TESTIMONIALS
// Editorial testimonial carousel — Bungkus Indonesia
// Menggunakan GSAP SplitText + block reveal dari section existing.
// =============================================

const CLIENT_TESTIMONIALS = [
  {
    id: "makanan-nusantara",
    company: "PT Makanan Nusantara",
    quote:
      "Bungkus Indonesia telah menjadi mitra kemasan kami selama 5 tahun. Kualitas produk dan layanan mereka sangat konsisten.",
    author: "Budi Santoso",
    role: "Procurement Manager",
    initials: "B",
  },
  {
    id: "dapur-mama-siti",
    company: "Dapur Mama Siti",
    quote:
      "Sebagai UMKM, kami sangat terbantu dengan MOQ yang fleksibel dan harga yang kompetitif dari Bungkus Indonesia.",
    author: "Siti Rahayu",
    role: "Owner",
    initials: "S",
  },
  {
    id: "berkah-snacks",
    company: "CV Berkah Snacks",
    quote:
      "Proses custom branding sangat mudah dan hasilnya memuaskan. Tim mereka sangat responsif dan profesional.",
    author: "Ahmad Wijaya",
    role: "Marketing Director",
    initials: "A",
  },
] as const;

function ClientTestimonials() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const prefersReducedMotion = Boolean(useReducedMotion());

  const sectionRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const quoteRef = useRef<HTMLQuoteElement>(null);

  // Magnetic pointer movement for the oversized index number.
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const springX = useSpring(mouseX, { damping: 25, stiffness: 200 });
  const springY = useSpring(mouseY, { damping: 25, stiffness: 200 });
  const numberX = useTransform(springX, [-500, 500], [-17, 17]);
  const numberY = useTransform(springY, [-350, 350], [-10, 10]);

  const current = CLIENT_TESTIMONIALS[activeIndex];
  const total = CLIENT_TESTIMONIALS.length;
  const currentNumber = String(activeIndex + 1).padStart(2, "0");

  const goNext = () => {
    setActiveIndex((previous) => (previous + 1) % total);
  };

  const goPrevious = () => {
    setActiveIndex((previous) => (previous - 1 + total) % total);
  };

  // Auto-advance follows the original testimonial prompt (6 seconds).
  // The timer pauses while the visitor hovers or focuses the carousel.
  useEffect(() => {
    if (prefersReducedMotion || isPaused || total < 2) return;

    const timer = window.setInterval(() => {
      setActiveIndex((previous) => (previous + 1) % total);
    }, 6000);

    return () => window.clearInterval(timer);
  }, [activeIndex, isPaused, prefersReducedMotion, total]);

  // Subtle entrance reveal for the clean editorial composition.
  useGSAP(
    () => {
      const section = sectionRef.current;
      const content = contentRef.current;

      if (!section || !content || prefersReducedMotion) return;

      gsap.fromTo(
        content,
        { autoAlpha: 0, y: 24 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.8,
          ease: "power3.out",
          scrollTrigger: {
            trigger: section,
            start: "top 82%",
            once: true,
          },
        }
      );
    },
    { scope: sectionRef }
  );

  // Reuse the same SplitText line-mask + sliding block technique already
  // used by BrandIntroduction and ProductShowcase in this file.
  useGSAP(
    () => {
      const quoteElement = quoteRef.current;
      if (!quoteElement) return;

      if (prefersReducedMotion) {
        gsap.set(quoteElement, { clearProps: "all" });
        return;
      }

      const split = SplitText.create(quoteElement, {
        type: "lines",
        linesClass: styles.productShowcaseRevealLine,
        mask: "lines",
        autoSplit: true,
        onSplit(self) {
          const lineItems = self.lines.map((line) => {
            const lineElement = line as HTMLElement;
            const content = document.createElement("span");
            content.className = styles.productShowcaseRevealContent;

            const block = document.createElement("span");
            block.className = styles.productShowcaseRevealBlock;
            block.setAttribute("aria-hidden", "true");

            while (lineElement.firstChild) {
              content.appendChild(lineElement.firstChild);
            }

            lineElement.append(content, block);

            gsap.set(content, { autoAlpha: 0 });
            gsap.set(block, {
              scaleX: 0,
              transformOrigin: "left center",
            });

            return { content, block };
          });

          const timeline = gsap.timeline({
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top 82%",
              toggleActions: "play none none none",
            },
          });

          lineItems.forEach(({ content, block }, index) => {
            const position = index * 0.10;

            timeline
              .to(
                block,
                {
                  scaleX: 1,
                  duration: 0.34,
                  ease: "power3.inOut",
                },
                position
              )
              .set(content, { autoAlpha: 1 }, position + 0.34)
              .set(
                block,
                { transformOrigin: "right center" },
                position + 0.34
              )
              .to(
                block,
                {
                  scaleX: 0,
                  duration: 0.42,
                  ease: "power3.inOut",
                },
                position + 0.34
              );
          });

          return timeline;
        },
      });

      return () => split.revert();
    },
    {
      scope: sectionRef,
      dependencies: [activeIndex, prefersReducedMotion],
      revertOnUpdate: true,
    }
  );

  const handleMouseMove = (event: MouseEvent<HTMLElement>) => {
    if (prefersReducedMotion) return;

    const bounds = sectionRef.current?.getBoundingClientRect();
    if (!bounds) return;

    const centerX = bounds.left + bounds.width / 2;
    const centerY = bounds.top + bounds.height / 2;

    mouseX.set(event.clientX - centerX);
    mouseY.set(event.clientY - centerY);
  };

  const resetPointer = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <section
      ref={sectionRef}
      id="client-testimonials"
      className={styles.testimonialSection}
      aria-label="Client testimonials"
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => {
        setIsPaused(false);
        resetPointer();
      }}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={(event) => {
        const nextTarget = event.relatedTarget as Node | null;
        if (!nextTarget || !event.currentTarget.contains(nextTarget)) {
          setIsPaused(false);
        }
      }}
    >
      <div className={styles.testimonialContainer}>
        {/* Oversized index number with the original magnetic parallax effect. */}
        <div
          className={styles.testimonialIndexPositioner}
          aria-hidden="true"
        >
          <motion.div
            className={styles.testimonialIndex}
            style={{ x: numberX, y: numberY }}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={current.id}
                initial={
                  prefersReducedMotion
                    ? false
                    : { opacity: 0, scale: 0.82, filter: "blur(10px)" }
                }
                animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                exit={
                  prefersReducedMotion
                    ? undefined
                    : { opacity: 0, scale: 1.08, filter: "blur(10px)" }
                }
                transition={{
                  duration: prefersReducedMotion ? 0 : 0.6,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                {currentNumber}
              </motion.span>
            </AnimatePresence>
          </motion.div>
        </div>

        <div className={styles.testimonialLayout}>
          {/* Main editorial quote and client identity. */}
          <div ref={contentRef} className={styles.testimonialMain}>
            <div className={styles.testimonialQuoteStage}>
              <blockquote
                ref={quoteRef}
                className={styles.testimonialQuote}
                aria-label={current.quote}
                key={current.id}
              >
                {current.quote}
              </blockquote>
            </div>

            <div className={styles.testimonialBottomRow}>
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={current.id}
                  className={styles.testimonialAuthor}
                  initial={
                    prefersReducedMotion ? false : { opacity: 0, y: 18 }
                  }
                  animate={{ opacity: 1, y: 0 }}
                  exit={
                    prefersReducedMotion ? undefined : { opacity: 0, y: -14 }
                  }
                  transition={{
                    duration: prefersReducedMotion ? 0 : 0.42,
                    delay: prefersReducedMotion ? 0 : 0.12,
                  }}
                >
                  <span className={styles.testimonialAvatar} aria-hidden="true">
                    {current.initials}
                  </span>
                  <span className={styles.testimonialAuthorDivider} />
                  <span className={styles.testimonialAuthorCopy}>
                    <strong>{current.author}</strong>
                    <span>
                      {current.role}, {current.company}
                    </span>
                  </span>
                </motion.div>
              </AnimatePresence>

              {/* Previous / next controls. */}
              <div className={styles.testimonialNavigation}>
                <div className={styles.testimonialNavigationButtons}>
                  <motion.button
                    type="button"
                    className={styles.testimonialPrevious}
                    onClick={goPrevious}
                    aria-label="Previous testimonial"
                    whileHover={prefersReducedMotion ? undefined : { y: -3 }}
                    whileTap={prefersReducedMotion ? undefined : { scale: 0.94 }}
                  >
                    <ArrowLeft size={20} strokeWidth={1.7} aria-hidden="true" />
                  </motion.button>

                  <motion.button
                    type="button"
                    className={styles.testimonialNext}
                    onClick={goNext}
                    aria-label="Next testimonial"
                    whileHover={prefersReducedMotion ? undefined : { y: -3 }}
                    whileTap={prefersReducedMotion ? undefined : { scale: 0.94 }}
                  >
                    <ArrowRight size={20} strokeWidth={1.7} aria-hidden="true" />
                  </motion.button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// =============================================
// CONTACT SECTION
// Bungkus Indonesia
// =============================================

const CONTACT_WHATSAPP = "6288296573991";
const CONTACT_EMAIL = "sh441963@gmail.com";
const CONTACT_MAPS = "https://maps.app.goo.gl/tT9jSn4cHMRnWgee6";

type VariableHoverTextProps = {
  text: string;
  className?: string;
};

/**
 * Letter-by-letter variable-font hover.
 * Each character gets a slightly different weight and delay so the movement
 * travels across the word instead of changing as one block.
 */
function VariableHoverText({
  text,
  className,
}: VariableHoverTextProps) {
  return (
    <span
      className={`${styles.variableHoverText} ${className ?? ""}`}
      aria-label={text}
    >
      {Array.from(text).map((character, index) => {
        const hoverWeight = 470 + ((index * 73 + text.length * 19) % 431);
        const hoverDelay = (index * 37 + text.length * 11) % 180;
        const hoverLift = -1 - (index % 3);
        const hoverTilt = ((index * 13) % 7) - 3;

        return (
          <span
            key={`${character}-${index}`}
            aria-hidden="true"
            style={
              {
                "--hover-weight": hoverWeight,
                "--hover-delay": `${hoverDelay}ms`,
                "--hover-lift": `${hoverLift}px`,
                "--hover-tilt": `${hoverTilt}deg`,
              } as CSSProperties
            }
          >
            {character === " " ? "\u00A0" : character}
          </span>
        );
      })}
    </span>
  );
}

type GlitchIconProps = {
  Icon: LucideIcon;
  size?: number;
  className?: string;
};

/**
 * Small, brand-coloured RGB split that plays on hover/focus.
 * It reuses the Lucide icon already installed in this project.
 */
function GlitchIcon({
  Icon,
  size = 22,
  className,
}: GlitchIconProps) {
  return (
    <span
      className={`${styles.glitchIcon} ${className ?? ""}`}
      aria-hidden="true"
    >
      <Icon
        size={size}
        strokeWidth={1.9}
        className={styles.glitchIconMain}
      />
      <Icon
        size={size}
        strokeWidth={1.9}
        className={`${styles.glitchIconLayer} ${styles.glitchIconLayerA}`}
      />
      <Icon
        size={size}
        strokeWidth={1.9}
        className={`${styles.glitchIconLayer} ${styles.glitchIconLayerB}`}
      />
    </span>
  );
}


function FinalCtaSection({
  onTrackOrder,
}: {
  onTrackOrder: (trigger: HTMLButtonElement) => void;
}) {
  const prefersReducedMotion = useReducedMotion();
  const marqueeText = "EVERY STEP · EVERY UPDATE · EVERY ORDER · ".repeat(8);

  return (
    <section
      id="final-cta"
      className={styles.finalCtaSection}
      aria-labelledby="final-cta-heading"
    >
      <div className={styles.finalCtaMarquee} aria-hidden="true">
        <div
          className={`${styles.finalCtaMarqueeTrack} ${
            prefersReducedMotion ? styles.finalCtaMarqueeStatic : ""
          }`}
        >
          <span>{marqueeText}</span>
          <span>{marqueeText}</span>
        </div>
      </div>

      <div className={styles.finalCtaContent}>
        <h2
          id="final-cta-heading"
          className={styles.finalCtaHeading}
        >
          <span className={styles.finalCtaHeadingLine}>
            <VariableHoverText text="TRACK YOUR" />
          </span>
          <span className={styles.finalCtaHeadingLine}>
            <VariableHoverText
              text="ORDER."
              className={styles.finalCtaAccent}
            />
          </span>
        </h2>

        <p className={styles.finalCtaNote}>
          Setiap pesanan memiliki proses. Pantau perkembangan
          pesanan Anda bersama Bungkus Indonesia.
        </p>

        <button
          type="button"
          className={styles.finalCtaButton}
          onClick={(event) => onTrackOrder(event.currentTarget)}
        >
          <Package size={19} aria-hidden="true" />
          <span>Lacak Pesanan Anda</span>
          <ArrowUpRight size={19} aria-hidden="true" />
        </button>

        <p className={styles.finalCtaFootnote}>
          Siapkan nomor Sales Order (SO) untuk memulai pelacakan pesanan.
        </p>
      </div>
    </section>
  );
}


function ContactSection({
  trackingOrder,
  onTrackAnother,
}: {
  trackingOrder: TrackingOrderRecord | null;
  onTrackAnother: () => void;
}) {
  const [form, setForm] = useState({
    fullName: "",
    company: "",
    email: "",
    whatsapp: "",
    packagingType: "",
    message: "",
  });

  const [isPrepared, setIsPrepared] = useState(false);

  const updateField = (field: keyof typeof form, value: string) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const messageBody = [
    "Halo Bungkus Indonesia, saya ingin berkonsultasi mengenai kebutuhan packaging.",
    "",
    `Nama Lengkap: ${form.fullName}`,
    `Brand / Perusahaan: ${form.company || "-"}`,
    `Email: ${form.email}`,
    `WhatsApp: ${form.whatsapp || "-"}`,
    `Kebutuhan Packaging: ${form.packagingType}`,
    "",
    "Detail Kebutuhan:",
    form.message,
  ].join("\n");

  const whatsappHref = `https://wa.me/${CONTACT_WHATSAPP}?text=${encodeURIComponent(
    messageBody
  )}`;

  
const emailSubject = `Konsultasi Packaging - ${form.fullName}`;

const emailHref = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
  CONTACT_EMAIL
)}&su=${encodeURIComponent(
  emailSubject
)}&body=${encodeURIComponent(
  messageBody
)}`;


  return (
    <section
      id="contact"
      className={styles.contactSection}
      aria-labelledby={trackingOrder ? "tracking-result-title" : "contact-heading"}
    >
      <div className={styles.contactAmbient} aria-hidden="true" />

      <div className={styles.contactContainer}>
        <div
          className={styles.contactGlass}
          data-has-tracking={trackingOrder ? "true" : undefined}
        >
          {/* LEFT: CONTACT INTRO OR ORDER TRACKING */}
          {trackingOrder ? (
            <OrderTrackingResult
              order={trackingOrder}
              onTrackAnother={onTrackAnother}
            />
          ) : (
          <motion.div
            className={styles.contactIntro}
            initial={{ opacity: 0, x: -35 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{
              duration: 0.8,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            <div className={styles.contactHeadingFrame}>
              <h2 id="contact-heading" className={styles.contactHeading}>
                Mari Wujudkan
                <span>Kemasan Terbaik.</span>
              </h2>
            </div>

            <p className={styles.contactDescription}>
              Punya ide atau kebutuhan packaging untuk brand Anda? Ceritakan
              kepada kami. Tim Bungkus Indonesia siap membantu mewujudkan solusi
              kemasan yang sesuai dengan kebutuhan bisnis Anda.
            </p>

            <div className={styles.contactInfoList}>
              <a
                href={`https://wa.me/${CONTACT_WHATSAPP}`}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.contactInfoItem}
                aria-label="Hubungi Bungkus Indonesia melalui WhatsApp"
              >
                <span className={styles.contactInfoIcon}>
                  <GlitchIcon Icon={MessageCircle} size={22} />
                </span>

                <span className={styles.contactInfoCopy}>
                  <small>WhatsApp</small>
                  <strong>
                    <VariableHoverText text="088296573991" />
                  </strong>
                </span>

                <ArrowUpRight
                  size={19}
                  className={styles.contactInfoArrow}
                />
              </a>

              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className={styles.contactInfoItem}
                aria-label="Kirim email kepada Bungkus Indonesia"
              >
                <span className={styles.contactInfoIcon}>
                  <GlitchIcon Icon={Mail} size={22} />
                </span>

                <span className={styles.contactInfoCopy}>
                  <small>Email</small>
                  <strong>
                    <VariableHoverText text="sh441963@gmail.com" />
                  </strong>
                </span>

                <ArrowUpRight
                  size={19}
                  className={styles.contactInfoArrow}
                />
              </a>

              <a
                href={CONTACT_MAPS}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.contactInfoItem}
                aria-label="Lihat lokasi Bungkus Indonesia di Google Maps"
              >
                <span className={styles.contactInfoIcon}>
                  <GlitchIcon Icon={MapPin} size={22} />
                </span>

                <span className={styles.contactInfoCopy}>
                  <small>Lokasi</small>
                  <strong>
                    <VariableHoverText text="Lihat Lokasi Kami" />
                  </strong>
                </span>

                <ArrowUpRight
                  size={19}
                  className={styles.contactInfoArrow}
                />
              </a>
            </div>
          </motion.div>
          )}

          {/* RIGHT */}
          <motion.div
            className={styles.contactFormPanel}
            initial={{ opacity: 0, y: 35 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{
              duration: 0.85,
              delay: 0.12,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            {!isPrepared ? (
              <form
                className={styles.contactForm}
                onSubmit={(event) => {
                  event.preventDefault();
                  setIsPrepared(true);
                }}
              >
                <div className={styles.contactFormHeader}>
                  <h3 className={styles.contactFormTitle}>Mulai Percakapan</h3>
                  <p className={styles.contactFormSubtitle}>
                    Isi informasi berikut untuk memulai konsultasi.
                  </p>
                </div>

                <div className={styles.contactFieldsGrid}>
                  <label className={styles.contactField}>
                    <span>Nama Lengkap *</span>
                    <input
                      className={styles.contactInput}
                      type="text"
                      name="fullName"
                      placeholder="Masukkan nama Anda"
                      autoComplete="name"
                      minLength={2}
                      maxLength={80}
                      value={form.fullName}
                      onChange={(event) =>
                        updateField("fullName", event.target.value)
                      }
                      required
                    />
                  </label>

                  <label className={styles.contactField}>
                    <span>Brand / Perusahaan</span>
                    <input
                      className={styles.contactInput}
                      type="text"
                      name="company"
                      placeholder="Nama brand atau perusahaan"
                      autoComplete="organization"
                      maxLength={100}
                      value={form.company}
                      onChange={(event) =>
                        updateField("company", event.target.value)
                      }
                    />
                  </label>

                  <label className={styles.contactField}>
                    <span>Alamat Email *</span>
                    <input
                      className={styles.contactInput}
                      type="email"
                      name="email"
                      placeholder="nama@email.com"
                      autoComplete="email"
                      value={form.email}
                      onChange={(event) =>
                        updateField("email", event.target.value)
                      }
                      required
                    />
                  </label>

                  <label className={styles.contactField}>
                    <span>Nomor WhatsApp</span>
                    <input
                      className={styles.contactInput}
                      type="tel"
                      name="whatsapp"
                      placeholder="08xxxxxxxxxx"
                      autoComplete="tel"
                      value={form.whatsapp}
                      onChange={(event) =>
                        updateField("whatsapp", event.target.value)
                      }
                    />
                  </label>
                </div>

                <label
                  className={`${styles.contactField} ${styles.contactFieldFull}`}
                >
                  <span>Kebutuhan Packaging *</span>
                  <select
                    className={styles.contactSelect}
                    name="packagingType"
                    value={form.packagingType}
                    onChange={(event) =>
                      updateField("packagingType", event.target.value)
                    }
                    required
                  >
                    <option value="" disabled>
                      Pilih kebutuhan packaging
                    </option>
                    <option value="Food Packaging">Food Packaging</option>
                    <option value="Beverage Packaging">Beverage Packaging</option>
                    <option value="Paper Bag">Paper Bag</option>
                    <option value="Shipping Packaging">Shipping Packaging</option>
                    <option value="Custom Packaging">Custom Packaging</option>
                    <option value="Lainnya">Lainnya</option>
                  </select>
                </label>

                <label
                  className={`${styles.contactField} ${styles.contactFieldFull}`}
                >
                  <span>Ceritakan Kebutuhan Anda *</span>
                  <textarea
                    className={styles.contactTextarea}
                    name="message"
                    placeholder="Ceritakan produk, jenis kemasan, atau kebutuhan bisnis Anda..."
                    rows={4}
                    maxLength={500}
                    value={form.message}
                    onChange={(event) =>
                      updateField("message", event.target.value)
                    }
                    required
                  />
                  <span
                    className={styles.contactCharacterCount}
                    aria-live="polite"
                  >
                    {form.message.length} / 500 karakter
                  </span>
                </label>

                <button type="submit" className={styles.contactSubmit}>
                  <span>
                    <VariableHoverText text="Kirim Pesan" />
                  </span>
                  <GlitchIcon Icon={Send} size={17} />
                </button>

                <p className={styles.contactPrivacy}>
                  Pesan Anda akan disiapkan untuk dikirim melalui WhatsApp atau
                  Email.
                </p>
              </form>
            ) : (
              <motion.div
                className={styles.contactSuccess}
                initial={{ opacity: 0, scale: 0.96, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.45 }}
                aria-live="polite"
              >
                <span className={styles.contactSuccessIcon}>
                  <CheckCircle2 size={35} />
                </span>

                <p className={styles.contactSuccessEyebrow}>
                  MESSAGE PREPARED
                </p>

                <h3>Terima Kasih, {form.fullName}!</h3>

                <p className={styles.contactSuccessDescription}>
                  Informasi Anda sudah siap. Silakan pilih WhatsApp atau Email
                  untuk melanjutkan pengiriman pesan kepada tim Bungkus
                  Indonesia.
                </p>

                <div className={styles.contactSuccessActions}>
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.contactSubmit}
                  >
                    <span>
                      <VariableHoverText text="Kirim melalui WhatsApp" />
                    </span>
                    <GlitchIcon Icon={MessageCircle} size={18} />
                  </a>

                  
<a
  href={emailHref}
  target="_blank"
  rel="noopener noreferrer"
  className={styles.contactEmailButton}
>
  <span>
    <VariableHoverText text="Kirim melalui Email" />
  </span>
  <GlitchIcon Icon={Mail} size={18} />
</a>

                </div>

                <button
                  type="button"
                  className={styles.contactEditButton}
                  onClick={() => setIsPrepared(false)}
                >
                  Kembali dan edit pesan
                </button>
              </motion.div>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
type TrackingStageId =
  | "received"
  | "confirmed"
  | "production"
  | "quality-control"
  | "shipping"
  | "completed";

type TrackingOrderRecord = {
  soNumber: string;
  orderDate: string;
  packagingName: string;
  quantity: number;
  quantityUnit: string;
  clientName?: string | null;
  estimatedCompletion?: string | null;
  lastUpdated?: string | null;
  stageHistory?: Partial<
    Record<
      TrackingStageId,
      {
        validatedAt?: string | null;
        note?: string | null;
      }
    >
  >;
};

const TRACKING_STAGES: {
  id: TrackingStageId;
  title: string;
  description: string;
}[] = [
  {
    id: "received",
    title: "Pesanan Diterima",
    description: "Pesanan telah diterima oleh tim Bungkus Indonesia.",
  },
  {
    id: "confirmed",
    title: "Konfirmasi Pesanan",
    description: "Detail dan spesifikasi pesanan telah dikonfirmasi.",
  },
  {
    id: "production",
    title: "Dalam Produksi",
    description: "Pesanan sedang diproses oleh tim produksi.",
  },
  {
    id: "quality-control",
    title: "Quality Control",
    description: "Pesanan menjalani pemeriksaan kualitas.",
  },
  {
    id: "shipping",
    title: "Siap Dikirim / Dalam Pengiriman",
    description: "Pesanan telah memasuki tahap pengiriman.",
  },
  {
    id: "completed",
    title: "Pesanan Selesai",
    description: "Seluruh proses pesanan telah diselesaikan.",
  },
];

function formatTrackingDate(value: string, includeTime = false) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat(
    "id-ID",
    includeTime
      ? { dateStyle: "medium", timeStyle: "short" }
      : { day: "numeric", month: "long", year: "numeric" }
  ).format(date);
}

function OrderTrackingResult({
  order,
  onTrackAnother,
}: {
  order: TrackingOrderRecord;
  onTrackAnother: () => void;
}) {
  const reduceMotion = useReducedMotion();

  const currentStageIndex = TRACKING_STAGES.findIndex(
    (stage) => !order.stageHistory?.[stage.id]?.validatedAt
  );

  const currentStatus =
    currentStageIndex === -1
      ? "Pesanan Selesai"
      : TRACKING_STAGES[currentStageIndex].title;

  const completedCount = TRACKING_STAGES.filter((stage) =>
    Boolean(order.stageHistory?.[stage.id]?.validatedAt)
  ).length;

  return (
    <motion.section
      id="tracking-result"
      className={styles.trackingResultSection}
      initial={
        reduceMotion
          ? false
          : { opacity: 0, y: 24, filter: "blur(7px)" }
      }
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      transition={{
        duration: 0.7,
        ease: [0.22, 1, 0.36, 1],
      }}
      aria-live="polite"
    >
      <div className={styles.trackingResultShell}>
        <div className={styles.trackingResultHeader}>
          <div>
            <span className={styles.trackingResultEyebrow}>
              BUNGKUS INDONESIA / ORDER TRACKING
            </span>

            <h2
              id="tracking-result-title"
              className={styles.trackingResultTitle}
            >
              Lacak Pesanan.
            </h2>

            <p className={styles.trackingResultDescription}>
              Pantau perkembangan pesanan packaging Anda bersama
              Bungkus Indonesia.
            </p>

            {order.lastUpdated && (
              <span className={styles.trackingResultLastUpdated}>
                Terakhir diperbarui: {formatTrackingDate(order.lastUpdated, true)}
              </span>
            )}
          </div>

          <div className={styles.trackingResultHeaderActions}>
            <span className={styles.trackingResultStatus}>
              {currentStatus}
            </span>

            <button
              type="button"
              className={styles.trackingResultSearchButton}
              onClick={onTrackAnother}
            >
              <Search size={14} aria-hidden="true" />
              Lacak SO lain
            </button>
          </div>
        </div>

        <div className={styles.trackingResultMetaGrid}>
          <div className={styles.trackingResultMetaCard}>
            <span>Nomor Sales Order</span>
            <strong>{order.soNumber}</strong>
          </div>

          {order.clientName && (
            <div className={styles.trackingResultMetaCard}>
              <span>Nama Client</span>
              <strong>{order.clientName}</strong>
            </div>
          )}

          <div className={styles.trackingResultMetaCard}>
            <span>Tanggal Pesanan</span>
            <strong>{formatTrackingDate(order.orderDate)}</strong>
          </div>

          <div className={styles.trackingResultMetaCard}>
            <span>Jenis Packaging</span>
            <strong>{order.packagingName}</strong>
          </div>

          <div className={styles.trackingResultMetaCard}>
            <span>Jumlah Pesanan</span>
            <strong>
              {new Intl.NumberFormat("id-ID").format(order.quantity)}{' '}
              {order.quantityUnit}
            </strong>
          </div>

          {order.estimatedCompletion && (
            <div className={styles.trackingResultMetaCard}>
              <span>Estimasi Selesai</span>
              <strong>{formatTrackingDate(order.estimatedCompletion)}</strong>
            </div>
          )}
        </div>

        <div className={styles.trackingTimelineSection}>
          <div className={styles.trackingTimelineHeader}>
            <div>
              <h3>Progress Pesanan</h3>
              <p>Ikuti setiap tahapan pengerjaan pesanan Anda.</p>
            </div>

            <span>
              {completedCount} / {TRACKING_STAGES.length} Tahap
            </span>
          </div>

          <div className={styles.trackingTimeline}>
            {TRACKING_STAGES.map((stage, index) => {
              const stageRecord = order.stageHistory?.[stage.id];
              const validatedAt = stageRecord?.validatedAt;
              const isCompleted = Boolean(validatedAt);

              const state:
                | "completed"
                | "current"
                | "pending" = isCompleted
                ? "completed"
                : index === currentStageIndex
                  ? "current"
                  : "pending";

              return (
                <motion.div
                  key={stage.id}
                  className={styles.trackingTimelineItem}
                  data-state={state}
                  initial={reduceMotion ? false : { opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{
                    duration: 0.4,
                    delay: reduceMotion ? 0 : index * 0.06,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  <div className={styles.trackingTimelineRail}>
                    <span className={styles.trackingTimelineMarker}>
                      {isCompleted ? (
                        <CheckCircle2 size={17} strokeWidth={2.5} />
                      ) : state === "current" ? (
                        <span className={styles.trackingTimelineCurrentDot} />
                      ) : null}
                    </span>

                    {index !== TRACKING_STAGES.length - 1 && (
                      <span
                        className={styles.trackingTimelineConnector}
                        data-state={isCompleted ? "completed" : "pending"}
                      />
                    )}
                  </div>

                  <div className={styles.trackingTimelineContent}>
                    <div className={styles.trackingTimelineHeading}>
                      <h4>{stage.title}</h4>
                      <span
                        className={styles.trackingStageBadge}
                        data-state={state}
                      >
                        {state === "completed"
                          ? "Selesai"
                          : state === "current"
                            ? "Sedang Berjalan"
                            : "Menunggu"}
                      </span>
                    </div>

                    <p>{stage.description}</p>

                    {validatedAt && (
                      <time
                        className={styles.trackingTimelineDate}
                        dateTime={validatedAt}
                      >
                        <CheckCircle2 size={13} />
                        {formatTrackingDate(validatedAt, true)}
                      </time>
                    )}

                    {stageRecord?.note && (
                      <p className={styles.trackingTimelineNote}>
                        Catatan tim: {stageRecord.note}
                      </p>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </motion.section>
  );
}

// =============================================
// FOOTER SECTION
// PREMIUM LIQUID GLASS — BUNGKUS INDONESIA
// =============================================

function FooterSection() {
  const footerRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = Boolean(useReducedMotion());

  // Tahun diperbarui setelah komponen dimuat di browser.
  const [currentYear, setCurrentYear] = useState<number | null>(null);

  useEffect(() => {
    setCurrentYear(new Date().getFullYear());
  }, []);

  const whatsappMessage =
    "Halo Bungkus Indonesia, saya ingin berkonsultasi mengenai kebutuhan packaging.";

  const whatsappHref = `https://wa.me/${CONTACT_WHATSAPP}?text=${encodeURIComponent(
    whatsappMessage
  )}`;

  // Animasi reveal ketika footer memasuki viewport.
  useGSAP(
    () => {
      const footer = footerRef.current;

      if (!footer || prefersReducedMotion) return;

      const items = gsap.utils.toArray<HTMLElement>(
        "[data-footer-reveal]",
        footer
      );

      gsap.fromTo(
        items,
        {
          autoAlpha: 0,
          y: 22,
          filter: "blur(6px)",
        },
        {
          autoAlpha: 1,
          y: 0,
          filter: "blur(0px)",
          duration: 0.8,
          stagger: 0.09,
          ease: "power3.out",
          scrollTrigger: {
            trigger: footer,
            start: "top 92%",
            once: true,
          },
        }
      );
    },
    { scope: footerRef }
  );

  return (
    <footer
      ref={footerRef}
      id="footer"
      className={styles.siteFooter}
      aria-label="Footer Bungkus Indonesia"
    >
      {/* Ambient Liquid Glass */}
      <div
        className={styles.siteFooterAmbient}
        aria-hidden="true"
      />

      <div className={styles.siteFooterInner}>

        {/* BRAND + NAVIGATION */}
        <div className={styles.siteFooterTop}>

          {/* BRAND */}
          <div
            className={styles.siteFooterBrand}
            data-footer-reveal
          >
            <a
              href="#beranda"
              className={styles.siteFooterLogo}
              aria-label="Bungkus Indonesia - Beranda"
            >
              <Image
                src="/images/brand/logo_bungkus.png"
                alt="Bungkus Indonesia"
                width={440}
                height={220}
              />
            </a>

            <p className={styles.siteFooterDescription}>
              Partner solusi kemasan untuk membantu bisnis
              menghadirkan produk yang lebih menarik,
              profesional, dan berkesan.
            </p>

            {/* WHATSAPP LIQUID GLASS CTA */}
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.siteFooterCta}
              onPointerMove={(event) => {
                if (event.pointerType === "touch") return;

                const rect =
                  event.currentTarget.getBoundingClientRect();

                event.currentTarget.style.setProperty(
                  "--footer-glass-x",
                  `${event.clientX - rect.left}px`
                );

                event.currentTarget.style.setProperty(
                  "--footer-glass-y",
                  `${event.clientY - rect.top}px`
                );
              }}
              onPointerLeave={(event) => {
                event.currentTarget.style.setProperty(
                  "--footer-glass-x",
                  "50%"
                );

                event.currentTarget.style.setProperty(
                  "--footer-glass-y",
                  "50%"
                );
              }}
            >
              <span className={styles.siteFooterCtaIcon}>
                <MessageCircle size={19} strokeWidth={1.8} />
              </span>

              <span className={styles.siteFooterCtaLabel}>
                Konsultasi via WhatsApp
              </span>

              <ArrowUpRight
                size={18}
                className={styles.siteFooterCtaArrow}
              />
            </a>
          </div>

          {/* NAVIGATION */}
          <nav
            className={styles.siteFooterNav}
            aria-label="Navigasi footer"
          >

            {/* JELAJAHI */}
            <div
              className={styles.siteFooterNavGroup}
              data-footer-reveal
            >
              <h3 className={styles.siteFooterNavTitle}>
                Jelajahi
              </h3>

              <a href="#beranda" className={styles.siteFooterNavLink}>
                Beranda
              </a>

              <a
                href="#brand-introduction"
                className={styles.siteFooterNavLink}
              >
                Tentang Kami
              </a>

              <a href="#produk" className={styles.siteFooterNavLink}>
                Produk
              </a>

              <a
                href="#our-capabilities"
                className={styles.siteFooterNavLink}
              >
                Kapabilitas
              </a>

              <a
                href="#client-testimonials"
                className={styles.siteFooterNavLink}
              >
                Testimoni
              </a>
            </div>

            {/* PERUSAHAAN */}
            <div
              className={styles.siteFooterNavGroup}
              data-footer-reveal
            >
              <h3 className={styles.siteFooterNavTitle}>
                Perusahaan
              </h3>

              <a
                href="#meet-our-team"
                className={styles.siteFooterNavLink}
              >
                Tim Kami
              </a>

              <a
                href="#our-partners"
                className={styles.siteFooterNavLink}
              >
                Mitra Kami
              </a>
            </div>

            {/* HUBUNGI KAMI */}
            <div
              className={styles.siteFooterNavGroup}
              data-footer-reveal
            >
              <h3 className={styles.siteFooterNavTitle}>
                Hubungi Kami
              </h3>

              <a
                href={`https://wa.me/${CONTACT_WHATSAPP}`}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.siteFooterNavLink}
              >
                WhatsApp
              </a>

              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className={styles.siteFooterNavLink}
              >
                Email
              </a>

              <a
                href={CONTACT_MAPS}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.siteFooterNavLink}
              >
                Lokasi Kami
              </a>
            </div>

          </nav>
        </div>

        {/* E-COMMERCE + SOCIAL MEDIA */}
        <div
          className={styles.siteFooterChannels}
          data-footer-reveal
        >
          <div className={styles.siteFooterChannelsHeading}>
            <h3>Belanja & Ikuti Kami</h3>

            <p>
              Temukan produk dan informasi terbaru
              Bungkus Indonesia melalui kanal resmi kami.
            </p>
          </div>

          <div className={styles.siteFooterChannelsLinks}>

            {/* SHOPEE */}
            <a
              href="https://shopee.co.id/bungkuspackagingonline"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Kunjungi Shopee Bungkus Indonesia"
              className={styles.siteFooterChannelLink}
            >
              <ShoppingBag size={17} />
              <span>Shopee</span>
              <ArrowUpRight size={14} />
            </a>

            {/* INSTAGRAM */}
            <a
              href="https://www.instagram.com/bungkusindonesia/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Kunjungi Instagram Bungkus Indonesia"
              className={styles.siteFooterChannelLink}
            >
              <svg
  width="17"
  height="17"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  strokeWidth="1.8"
  strokeLinecap="round"
  strokeLinejoin="round"
  aria-hidden="true"
>
  <rect x="3" y="3" width="18" height="18" rx="5" />
  <circle cx="12" cy="12" r="4" />
  <circle
    cx="17.5"
    cy="6.5"
    r="0.8"
    fill="currentColor"
    stroke="none"
  />
</svg>
              <span>Instagram</span>
              <ArrowUpRight size={14} />
            </a>

            {/* TIKTOK */}
            <a
              href="https://www.tiktok.com/@bungkusindonesia"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Kunjungi TikTok Bungkus Indonesia"
              className={styles.siteFooterChannelLink}
            >
              <Music2 size={17} />
              <span>TikTok</span>
              <ArrowUpRight size={14} />
            </a>

          </div>
        </div>

        {/* COPYRIGHT + LEGAL */}
        <div
          className={styles.siteFooterBottom}
          data-footer-reveal
        >
          <p>
            © {currentYear ?? 2026} Bungkus Indonesia.
            Hak cipta dilindungi.
          </p>

          <div className={styles.siteFooterLegal}>
            <a
              href="/kebijakan-privasi"
              className={styles.siteFooterLegalLink}
            >
              Kebijakan Privasi
            </a>

            <a
              href="/syarat-ketentuan"
              className={styles.siteFooterLegalLink}
            >
              Syarat & Ketentuan
            </a>

            <a
              href="#beranda"
              className={styles.siteFooterBackToTop}
            >
              Kembali ke atas
              <ArrowUpRight size={14} />
            </a>
          </div>
        </div>

      </div>
    </footer>
  );
}


export default function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion();

  // ORDER TRACKING STATE
  const [isTrackingModalOpen, setIsTrackingModalOpen] = useState(false);
  const [trackingSo, setTrackingSo] = useState("");
  const [trackingMessage, setTrackingMessage] = useState("");
  const [trackingOrder, setTrackingOrder] =
    useState<TrackingOrderRecord | null>(null);

  // Setter ini digunakan saat API/database pesanan sudah diintegrasikan.
  void setTrackingOrder;

  const trackingInputRef = useRef<HTMLInputElement>(null);
  
const trackingTriggerRef = useRef<HTMLElement | null>(null);


  const openTrackingModal = () => {
    setTrackingSo("");
    setTrackingMessage("");
    setIsTrackingModalOpen(true);
  };

  const closeTrackingModal = () => {
    setIsTrackingModalOpen(false);
  };

  const handleTrackingSubmit = (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
    const normalizedSo = trackingSo.trim().toUpperCase();

    if (!normalizedSo) {
      setTrackingMessage("Masukkan nomor SO terlebih dahulu.");
      return;
    }

    setTrackingSo(normalizedSo);
    setTrackingMessage(
      "Sistem pelacakan belum terhubung ke database pesanan. Validasi nomor SO akan aktif setelah database dan API pesanan tersedia."
    );
  };

  // LOCK BODY SCROLL WHILE THE MODAL IS OPEN
  useEffect(() => {
    if (!isTrackingModalOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusFrame = window.requestAnimationFrame(() => {
      trackingInputRef.current?.focus();
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsTrackingModalOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.cancelAnimationFrame(focusFrame);
      window.removeEventListener("keydown", handleKeyDown);
      trackingTriggerRef.current?.focus();
    };
  }, [isTrackingModalOpen]);

  // SCROLL TO THE RESULT WHEN REAL ORDER DATA IS CONNECTED
  useEffect(() => {
    if (!trackingOrder) return;

    const frame = window.requestAnimationFrame(() => {
      document.getElementById("tracking-result")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });

    return () => window.cancelAnimationFrame(frame);
  }, [trackingOrder]);
  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;
      const stage = section.querySelector<HTMLElement>(
        "[data-stage]"
      );
      const logo = section.querySelector<HTMLElement>(
        "[data-logo]"
      );
      const title = section.querySelector<HTMLElement>(
        "[data-title]"
      );
      const cue = section.querySelector<HTMLElement>(
        "[data-cue]"
      );
      const cta = section.querySelector<HTMLElement>(
        "[data-cta]"
      );
      const products = gsap.utils.toArray<HTMLElement>(
        "[data-product]",
        section
      );
      const planes = gsap.utils.toArray<HTMLElement>(
        "[data-parallax]",
        section
      );
      if (!stage || !logo || !title || !cue || !cta) {
        console.error(
          "HeroSection: Required elements not found."
        );
        return;
      }
      const media = gsap.matchMedia();
      media.add(
        {
          reduce: "(prefers-reduced-motion: reduce)",
          mobile: "(max-width: 767px)",
          desktop: "(min-width: 768px)",
        },
        (context) => {
          const {
            reduce,
            mobile,
          } = context.conditions as {
            reduce: boolean;
            mobile: boolean;
            desktop: boolean;
          };
          gsap.set(title, {
            scale: 1,
            opacity: 1,
            autoAlpha: 1,
            transformOrigin: "center center",
          });
          gsap.set(logo, {
            autoAlpha: 1,
            y: 0,
            scale: 1,
          });
          gsap.set(cue, {
            autoAlpha: 1,
          });
          gsap.set(cta, {
            autoAlpha: 1,
            y: 0,
          });
          if (reduce) {
            gsap.set(products, {
              autoAlpha: 0,
            });
            return;
          }
          gsap.fromTo(
            logo,
            {
              y: -18,
              scale: 0.92,
              filter: "blur(6px)",
            },
            {
              y: 0,
              scale: 1,
              filter: "blur(0px)",
              duration: 1.2,
              delay: 0.1,
              ease: "power3.out",
              clearProps: "filter",
            }
          );
          const farZ = mobile ? -1200 : -1700;
          const nearZ = mobile ? 350 : 500;
          const setPositions = () => {
            const rect = stage.getBoundingClientRect();
            products.forEach((product, index) => {
              const angle =
                index * 137.5 * Math.PI / 180;
              const radiusX =
                rect.width *
                (0.28 + (index % 3) * 0.08);
              const radiusY =
                rect.height *
                (0.26 + (index % 2) * 0.09);
              const rotation =
                (index % 2 === 0 ? 1 : -1) *
                (3 + (index % 5) * 2);
              gsap.set(product, {
                xPercent: -50,
                yPercent: -50,
                x: Math.cos(angle) * radiusX,
                y: Math.sin(angle) * radiusY,
                rotation,
              });
            });
          };
          setPositions();
          gsap.set(products, {
            z: farZ,
            autoAlpha: 0,
          });
          const timeline = gsap.timeline({
            defaults: {
              ease: "none",
            },
            scrollTrigger: {
              trigger: section,
              start: "top top",
              end: "bottom bottom",
              scrub: 0.65,
              invalidateOnRefresh: true,
              onRefreshInit: setPositions,
            },
          });
          timeline
            .to(
              title,
              {
                scale: 1.35,
                duration: 0.5,
              },
              0.5
            )
            .to(
              title,
              {
                autoAlpha: 0,
                duration: 0.15,
              },
              0.85
            )
            .to(
              cue,
              {
                autoAlpha: 0,
                duration: 0.12,
              },
              0
            )
            .to(
              cta,
              {
                autoAlpha: 0,
                y: -18,
                duration: 0.22,
              },
              0.06
            );
          products.forEach((product, index) => {
            const start =
              (index / products.length) * 0.45;
            const duration = 0.55;
            timeline
              .to(
                product,
                {
                  z: nearZ,
                  duration,
                },
                start
              )
              .to(
                product,
                {
                  autoAlpha: 1,
                  duration: duration * 0.18,
                },
                start
              )
              .to(
                product,
                {
                  autoAlpha: 0,
                  duration: duration * 0.16,
                },
                start + duration * 0.82
              );
          });
          const setters = planes.map((plane) => ({
            x: gsap.quickTo(plane, "x", {
              duration: 0.65,
              ease: "power3.out",
            }),
            y: gsap.quickTo(plane, "y", {
              duration: 0.65,
              ease: "power3.out",
            }),
          }));
          const handlePointerMove = (
            event: PointerEvent
          ) => {
            if (
              mobile ||
              event.pointerType === "touch"
            ) {
              return;
            }
            const rect = stage.getBoundingClientRect();
            if (!rect.width || !rect.height) return;
            const x =
              (
                (event.clientX - rect.left) /
                rect.width - 0.5
              ) * -90;
            const y =
              (
                (event.clientY - rect.top) /
                rect.height - 0.5
              ) * -90;
            setters.forEach((setter) => {
              setter.x(x);
              setter.y(y);
            });
          };
          const resetPointer = () => {
            setters.forEach((setter) => {
              setter.x(0);
              setter.y(0);
            });
          };
          stage.addEventListener(
            "pointermove",
            handlePointerMove,
            { passive: true }
          );
          stage.addEventListener(
            "pointerleave",
            resetPointer
          );
          return () => {
            stage.removeEventListener(
              "pointermove",
              handlePointerMove
            );
            stage.removeEventListener(
              "pointerleave",
              resetPointer
            );
          };
        }
      );
      return () => media.revert();
    },
    {
      scope: sectionRef,
    }
  );
  return (
    <div className={styles.landingPage}>
      <div
        className={styles.sharedBackground}
        aria-hidden="true"
      >
        <SmokeShaderBackground />
      </div>
      <div className={styles.landingContent}>
        <section
          ref={sectionRef}
          id="beranda"
          className={styles.section}
          aria-label="Hero Bungkus Indonesia"
        >
          <div
            data-stage
            className={styles.stage}
          >
            <a
              href="#beranda"
              data-logo
              className={styles.logo}
              aria-label="Bungkus Indonesia"
            >
              <Image
                src="/images/brand/logo_bungkus.png"
                alt="Bungkus Indonesia"
                width={2000}
                height={1000}
                priority
              />
            </a>

            <div
              className={styles.scene}
              aria-hidden="true"
            >
              {PRODUCTS.map((product) => (
                <div
                  key={product.file}
                  data-parallax
                  className={styles.plane}
                >
                  <div
                    data-product
                    className={styles.product}
                  >
                    <Image
                      src={`/images/hero/products/${product.file}`}
                      alt=""
                      fill
                      sizes="(max-width: 767px) 180px, 270px"
                      draggable={false}
                      className={styles.productImage}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className={styles.content}>
              <div
                data-title
                className={styles.titleBlock}
              >
                <p className={styles.eyebrow}>
                  Solusi Kemasan untuk Bisnis
                </p>

<h1 className={styles.heading}>
  <span className={styles.headingLine}>
    <motion.span
      className={styles.headingText}
      initial={
        prefersReducedMotion
          ? false
          : { opacity: 0, y: "-110%" }
      }
      animate={{ opacity: 1, y: "0%" }}
      transition={
        prefersReducedMotion
          ? { duration: 0 }
          : {
              type: "spring",
              stiffness: 50,
              damping: 18,
              delay: 0.1,
            }
      }
    >
      Kemasan yang
    </motion.span>
  </span>

  <span className={styles.headingLine}>
    <motion.span
      className={styles.headingText}
      initial={
        prefersReducedMotion
          ? false
          : { opacity: 0, y: "-110%" }
      }
      animate={{ opacity: 1, y: "0%" }}
      transition={
        prefersReducedMotion
          ? { duration: 0 }
          : {
              type: "spring",
              stiffness: 50,
              damping: 18,
              delay: 0.24,
            }
      }
    >
      <strong className={styles.headingBold}>
        Menguatkan
      </strong>
    </motion.span>
  </span>

  <span className={styles.headingLine}>
    <motion.span
      className={styles.headingText}
      initial={
        prefersReducedMotion
          ? false
          : { opacity: 0, y: "-110%" }
      }
      animate={{ opacity: 1, y: "0%" }}
      transition={
        prefersReducedMotion
          ? { duration: 0 }
          : {
              type: "spring",
              stiffness: 50,
              damping: 18,
              delay: 0.38,
            }
      }
    >
     <em className={styles.headingItalic}>
  Identitas
</em>{" "}
<em className={`${styles.headingItalic} ${styles.headingItalicNavy}`}>
  Brand Anda.
</em>
    </motion.span>
  </span>
</h1>
                <p className={styles.description}>
                  Kemasan untuk produk makanan, minuman,
                  dan pengiriman yang dirancang mengikuti
                  kebutuhan bisnis Anda.
                </p>
              </div>


<nav
  data-cta
  className={styles.actions}
  aria-label="Aksi utama"
>
  {ACTIONS.map(({ href, label, Icon }) => (
    <a
      key={href}
      href={href}
      onClick={(event) => {
        event.preventDefault();

        const target = document.getElementById(
          href.replace("#", "")
        );

        target?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      }}
      aria-label={label}
      title={label}
    >
      <Icon
        size={21}
        strokeWidth={1.8}
        aria-hidden="true"
      />
      <span>{label}</span>
    </a>
  ))}
</nav>

            </div>

            <div
              data-cue
              className={styles.cue}
            >
              Gulir untuk melihat lebih banyak
              <span />
            </div>
          </div>
        </section>

        {/* ORDER TRACKING CENTER MODAL */}
        {isTrackingModalOpen &&
          typeof document !== "undefined" &&
          createPortal(
            <div
              className={styles.trackingModalBackdrop}
              role="presentation"
              onMouseDown={(event) => {
                if (event.target === event.currentTarget) {
                  closeTrackingModal();
                }
              }}
            >
              <div
                className={styles.trackingModalDialog}
                role="dialog"
                aria-modal="true"
                aria-labelledby="tracking-modal-title"
                aria-describedby="tracking-modal-description"
                onMouseDown={(event) => event.stopPropagation()}
              >
                <button
                  type="button"
                  className={styles.trackingModalClose}
                  onClick={closeTrackingModal}
                  aria-label="Tutup modal tracking"
                >
                  ×
                </button>

                <div className={styles.trackingModalIcon}>
                  <Package size={25} strokeWidth={1.8} />
                </div>

                <h2
                  id="tracking-modal-title"
                  className={styles.trackingModalTitle}
                >
                  Lacak Pesanan Anda.
                </h2>

                <p
                  id="tracking-modal-description"
                  className={styles.trackingModalDescription}
                >
                  Masukkan nomor Sales Order untuk melihat
                  perkembangan pesanan packaging Anda.
                </p>

                <form
                  className={styles.trackingModalForm}
                  onSubmit={handleTrackingSubmit}
                >
                  <label
                    htmlFor="tracking-so-number"
                    className={styles.trackingModalLabel}
                  >
                    Nomor Sales Order (SO)
                  </label>

                  <div className={styles.trackingModalInputWrap}>
                    <Search
                      size={19}
                      className={styles.trackingModalInputIcon}
                      aria-hidden="true"
                    />
                    <input
                      ref={trackingInputRef}
                      id="tracking-so-number"
                      name="soNumber"
                      type="text"
                      value={trackingSo}
                      onChange={(event) => {
                        setTrackingSo(event.target.value.toUpperCase());
                        setTrackingMessage("");
                      }}
                      placeholder="Masukkan nomor SO Anda"
                      autoComplete="off"
                      autoCapitalize="characters"
                      spellCheck={false}
                      maxLength={50}
                      required
                      className={styles.trackingModalInput}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={!trackingSo.trim()}
                    className={styles.trackingModalSubmit}
                  >
                    <span>Lacak Pesanan</span>
                    <ArrowUpRight size={19} aria-hidden="true" />
                  </button>

                  {trackingMessage && (
                    <p
                      className={styles.trackingModalMessage}
                      role="status"
                      aria-live="polite"
                    >
                      {trackingMessage}
                    </p>
                  )}
                </form>

                <p className={styles.trackingModalHint}>
                  Gunakan nomor SO yang diberikan oleh tim
                  Bungkus Indonesia.
                </p>
              </div>
            </div>,
            document.body
          )}

<BrandIntroduction />
<CompanyStatistics>

</CompanyStatistics>
<ProductShowcase />
<OurCapabilities />
<MeetOurTeam />
<OurPartners />

<FinalCtaSection
  onTrackOrder={(trigger) => {
    trackingTriggerRef.current = trigger;
    openTrackingModal();
  }}
/>

<ContactSection
  trackingOrder={trackingOrder}
  onTrackAnother={openTrackingModal}
/>

{/* CLIENT TESTIMONIALS */}
<ClientTestimonials />

{/* WEBSITE FOOTER */}
<FooterSection />
      </div>
    </div>
  );
}