"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";

import Image from "next/image";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { SplitText } from "gsap/SplitText";

import {
  motion,
  useReducedMotion,
} from "framer-motion";

import {
  MessageCircle,
  Package,
  Search,
  type LucideIcon,
} from "lucide-react";

import { createClient } from "@/lib/supabase/client";

import styles from "./HeroSection.module.css";

// =============================================
// TYPES
// =============================================

type HeroProduct = {
  id: string;
  image_url: string;
};

export type VariableHoverTextProps = {
  text: string;
  className?: string;
};

export type GlitchIconProps = {
  Icon: LucideIcon;
  size?: number;
  className?: string;

  classNames?: {
    root?: string;
    main?: string;
    layer?: string;
    layerA?: string;
    layerB?: string;
  };
};

// =============================================
// GSAP REGISTER
// =============================================

gsap.registerPlugin(
  ScrollTrigger,
  useGSAP,
  SplitText
);

// =============================================
// WEBGL VERTEX SHADER
// =============================================

const vertexShader = `
attribute vec2 a_position;

void main() {
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`;

// =============================================
// WEBGL FRAGMENT SHADER
// =============================================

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

// =============================================
// COMPILE WEBGL SHADER
// =============================================

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string
): WebGLShader | null {
  const shader = gl.createShader(type);

  if (!shader) return null;

  gl.shaderSource(shader, source);
  gl.compileShader(shader);

  if (
    !gl.getShaderParameter(
      shader,
      gl.COMPILE_STATUS
    )
  ) {
    console.error(
      "Blue smoke shader compilation failed:",
      gl.getShaderInfoLog(shader)
    );

    gl.deleteShader(shader);

    return null;
  }

  return shader;
}

// =============================================
// SMOKE SHADER BACKGROUND
// =============================================

function SmokeShaderBackground() {
  const canvasRef =
    useRef<HTMLCanvasElement>(null);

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

      if (vertex) {
        gl.deleteShader(vertex);
      }

      if (fragment) {
        gl.deleteShader(fragment);
      }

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

    if (
      !gl.getProgramParameter(
        program,
        gl.LINK_STATUS
      )
    ) {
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

    const positionLocation =
      gl.getAttribLocation(
        program,
        "a_position"
      );

    const resolutionLocation =
      gl.getUniformLocation(
        program,
        "u_resolution"
      );

    const timeLocation =
      gl.getUniformLocation(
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

    gl.bindBuffer(
      gl.ARRAY_BUFFER,
      buffer
    );

    gl.bufferData(
      gl.ARRAY_BUFFER,

      new Float32Array([
        -1, -1,
         3, -1,
        -1,  3,
      ]),

      gl.STATIC_DRAW
    );

    gl.enableVertexAttribArray(
      positionLocation
    );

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

    const prefersReducedMotion =
      window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

    // =========================================
    // RESIZE CANVAS
    // =========================================

    const resizeCanvas = () => {
      const rect =
        canvas.getBoundingClientRect();

      if (
        !rect.width ||
        !rect.height ||
        contextLost
      ) {
        return;
      }

      const pixelArea =
        rect.width * rect.height;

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

      gl.viewport(
        0,
        0,
        canvas.width,
        canvas.height
      );
    };

    // =========================================
    // DRAW SHADER
    // =========================================

    const draw = () => {
      if (
        contextLost ||
        gl.isContextLost()
      ) {
        return;
      }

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

      gl.drawArrays(
        gl.TRIANGLES,
        0,
        3
      );
    };

    // =========================================
    // STOP ANIMATION
    // =========================================

    const stopAnimation = () => {
      running = false;

      previousFrameTime = 0;

      if (frameId !== null) {
        window.cancelAnimationFrame(
          frameId
        );

        frameId = null;
      }
    };

    // =========================================
    // RENDER LOOP
    // =========================================

    const render = (
      timestamp: number
    ) => {
      frameId = null;

      if (
        !running ||
        document.hidden ||
        contextLost
      ) {
        return;
      }

      if (
        timestamp - lastRenderTime <
        1000 / 24
      ) {
        frameId =
          window.requestAnimationFrame(
            render
          );

        return;
      }

      if (previousFrameTime !== 0) {
        const delta = Math.min(
          (
            timestamp -
            previousFrameTime
          ) / 1000,

          0.05
        );

        elapsedSeconds += delta;
      }

      previousFrameTime = timestamp;

      lastRenderTime = timestamp;

      draw();

      if (
        running &&
        !document.hidden &&
        !contextLost
      ) {
        frameId =
          window.requestAnimationFrame(
            render
          );
      }
    };

    // =========================================
    // START ANIMATION
    // =========================================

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

      frameId =
        window.requestAnimationFrame(
          render
        );
    };

    // =========================================
    // WEBGL CONTEXT LOST
    // =========================================

    const handleContextLost = (
      event: Event
    ) => {
      event.preventDefault();

      contextLost = true;

      stopAnimation();

      canvas.style.display = "none";
    };

    // =========================================
    // PAGE VISIBILITY
    // =========================================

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

      if (
        !document.hidden &&
        !contextLost
      ) {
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

    let resizeObserver:
      ResizeObserver | null = null;

    if (
      typeof ResizeObserver !== "undefined"
    ) {
      resizeObserver =
        new ResizeObserver(
          handleResize
        );

      resizeObserver.observe(canvas);
    }

    window.addEventListener(
      "resize",
      handleResize,
      {
        passive: true,
      }
    );

    document.addEventListener(
      "visibilitychange",
      handleVisibilityChange
    );

    // =========================================
    // WEBGL CLEANUP
    // =========================================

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
        gl.bindBuffer(
          gl.ARRAY_BUFFER,
          null
        );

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

// =============================================
// HERO NAVIGATION ACTIONS
// =============================================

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

// =============================================
// VARIABLE FONT HOVER TEXT
// =============================================

export function VariableHoverText({
  text,
  className,
}: VariableHoverTextProps) {
  return (
    <span
      className={`${styles.variableHoverText} ${
        className ?? ""
      }`}
      aria-label={text}
    >
      {Array.from(text).map(
        (character, index) => {
          const hoverWeight =
            470 +
            (
              (
                index * 73 +
                text.length * 19
              ) % 431
            );

          const hoverDelay =
            (
              index * 37 +
              text.length * 11
            ) % 180;

          const hoverLift =
            -1 - (index % 3);

          const hoverTilt =
            ((index * 13) % 7) - 3;

          return (
            <span
              key={`${character}-${index}`}
              aria-hidden="true"
              style={
                {
                  "--hover-weight":
                    hoverWeight,

                  "--hover-delay":
                    `${hoverDelay}ms`,

                  "--hover-lift":
                    `${hoverLift}px`,

                  "--hover-tilt":
                    `${hoverTilt}deg`,
                } as CSSProperties
              }
            >
              {character === " "
                ? "\u00A0"
                : character}
            </span>
          );
        }
      )}
    </span>
  );
}

// =============================================
// RGB GLITCH ICON
// =============================================

export function GlitchIcon({
  Icon,
  size = 22,
  className,
  classNames,
}: GlitchIconProps) {
  return (
    <span
      className={`${styles.glitchIcon} ${
        classNames?.root ?? ""
      } ${className ?? ""}`}
      aria-hidden="true"
    >

      <Icon
        size={size}
        strokeWidth={1.9}
        className={`${styles.glitchIconMain} ${
          classNames?.main ?? ""
        }`}
      />

      <Icon
        size={size}
        strokeWidth={1.9}
        className={`${styles.glitchIconLayer} ${
          styles.glitchIconLayerA
        } ${
          classNames?.layer ?? ""
        } ${
          classNames?.layerA ?? ""
        }`}
      />

      <Icon
        size={size}
        strokeWidth={1.9}
        className={`${styles.glitchIconLayer} ${
          styles.glitchIconLayerB
        } ${
          classNames?.layer ?? ""
        } ${
          classNames?.layerB ?? ""
        }`}
      />

    </span>
  );
}

// =============================================
// MAIN HERO SECTION
// =============================================

export function HeroSection({
  currentYear,
}: {
  currentYear: number;
}) {

  const sectionRef =
    useRef<HTMLElement>(null);

  const prefersReducedMotion =
    useReducedMotion();

  const [heroProducts, setHeroProducts] =
    useState<HeroProduct[] | null>(null);

  void currentYear;

  // ===========================================
  // FETCH PRODUCTS FROM SUPABASE CMS
  // ===========================================

  useEffect(() => {
    let cancelled = false;

    const fetchProducts = async () => {
      try {
        const supabase = createClient();

        const { data, error } =
          await supabase

            .from("products")

            .select("id, image_url")

            .eq("is_active", true)

            .order("display_order", {
              ascending: true,
            })

            .order("id", {
              ascending: true,
            });

        if (error) {
          throw error;
        }

        if (cancelled) return;

        const products: HeroProduct[] = [];

        for (const product of data ?? []) {
          if (
            typeof product.id === "string" &&
            typeof product.image_url === "string" &&
            product.image_url.trim() !== ""
          ) {
            products.push({
              id: product.id,

              image_url: product.image_url,
            });
          }
        }

        setHeroProducts(products);

      } catch (error) {
        if (cancelled) return;

        console.error(
          "HeroSection: Failed to fetch products.",
          error
        );

        setHeroProducts([]);
      }
    };

    void fetchProducts();

    return () => {
      cancelled = true;
    };
  }, []);

  // ===========================================
  // GSAP HERO ANIMATIONS
  // ===========================================

  useGSAP(
    () => {

      // Wait for product data from Supabase.

      if (heroProducts === null) return;

      const section = sectionRef.current;

      if (!section) return;

      const stage =
        section.querySelector<HTMLElement>(
          "[data-stage]"
        );

      const logo =
        section.querySelector<HTMLElement>(
          "[data-logo]"
        );

      const title =
        section.querySelector<HTMLElement>(
          "[data-title]"
        );

      const cue =
        section.querySelector<HTMLElement>(
          "[data-cue]"
        );

      const cta =
        section.querySelector<HTMLElement>(
          "[data-cta]"
        );

      const products =
        gsap.utils.toArray<HTMLElement>(
          "[data-product]",
          section
        );

      const planes =
        gsap.utils.toArray<HTMLElement>(
          "[data-parallax]",
          section
        );

      if (
        !stage ||
        !logo ||
        !title ||
        !cue ||
        !cta
      ) {
        console.error(
          "HeroSection: Required elements not found."
        );

        return;
      }

      const media = gsap.matchMedia();

      media.add(
        {
          reduce:
            "(prefers-reduced-motion: reduce)",

          mobile:
            "(max-width: 767px)",

          desktop:
            "(min-width: 768px)",
        },

        (context) => {
          const { reduce, mobile } =
            context.conditions as {
              reduce: boolean;
              mobile: boolean;
              desktop: boolean;
            };

          // ===================================
          // INITIAL ANIMATION STATE
          // ===================================

          gsap.set(title, {
            scale: 1,
            opacity: 1,
            autoAlpha: 1,

            transformOrigin:
              "center center",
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

          // ===================================
          // REDUCED MOTION
          // ===================================

          if (reduce) {
            if (products.length > 0) {
              gsap.set(products, {
                autoAlpha: 0,
              });
            }

            return;
          }

          // ===================================
          // LOGO INTRO ANIMATION
          // ===================================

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

          // ===================================
          // PRODUCT DEPTH
          // ===================================

          const farZ = mobile
            ? -1200
            : -1700;

          const nearZ = mobile
            ? 350
            : 500;

          // ===================================
          // PRODUCT POSITION
          // ===================================

          const setPositions = () => {
            const rect =
              stage.getBoundingClientRect();

            products.forEach(
              (product, index) => {
                const angle =
                  (
                    index *
                    137.5 *
                    Math.PI
                  ) / 180;

                const radiusX =
                  rect.width *
                  (
                    0.28 +
                    (index % 3) * 0.08
                  );

                const radiusY =
                  rect.height *
                  (
                    0.26 +
                    (index % 2) * 0.09
                  );

                const rotation =
                  (
                    index % 2 === 0
                      ? 1
                      : -1
                  ) *
                  (
                    3 +
                    (index % 5) * 2
                  );

                gsap.set(product, {
                  xPercent: -50,

                  yPercent: -50,

                  x:
                    Math.cos(angle) *
                    radiusX,

                  y:
                    Math.sin(angle) *
                    radiusY,

                  rotation,
                });
              }
            );
          };

          setPositions();

          if (products.length > 0) {
            gsap.set(products, {
              z: farZ,
              autoAlpha: 0,
            });
          }

          // ===================================
          // SCROLL TRIGGER TIMELINE
          // ===================================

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

          // ===================================
          // DYNAMIC PRODUCT ANIMATION
          // ===================================

          products.forEach(
            (product, index) => {
              const start =
                (
                  index /
                  products.length
                ) * 0.45;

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

                    duration:
                      duration * 0.18,
                  },

                  start
                )

                .to(
                  product,

                  {
                    autoAlpha: 0,

                    duration:
                      duration * 0.16,
                  },

                  start + duration * 0.82
                );
            }
          );

          // ===================================
          // MOUSE PARALLAX
          // ===================================

          const setters = planes.map(
            (plane) => ({
              x: gsap.quickTo(
                plane,
                "x",

                {
                  duration: 0.65,
                  ease: "power3.out",
                }
              ),

              y: gsap.quickTo(
                plane,
                "y",

                {
                  duration: 0.65,
                  ease: "power3.out",
                }
              ),
            })
          );

          const handlePointerMove = (
            event: PointerEvent
          ) => {
            if (
              mobile ||
              event.pointerType === "touch"
            ) {
              return;
            }

            const rect =
              stage.getBoundingClientRect();

            if (
              !rect.width ||
              !rect.height
            ) {
              return;
            }

            const x =
              (
                (
                  event.clientX -
                  rect.left
                ) / rect.width - 0.5
              ) * -90;

            const y =
              (
                (
                  event.clientY -
                  rect.top
                ) / rect.height - 0.5
              ) * -90;

            setters.forEach(
              (setter) => {
                setter.x(x);
                setter.y(y);
              }
            );
          };

          const resetPointer = () => {
            setters.forEach(
              (setter) => {
                setter.x(0);
                setter.y(0);
              }
            );
          };

          stage.addEventListener(
            "pointermove",
            handlePointerMove,

            {
              passive: true,
            }
          );

          stage.addEventListener(
            "pointerleave",
            resetPointer
          );

          // ===================================
          // GSAP EVENT CLEANUP
          // ===================================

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

      dependencies: [heroProducts],

      revertOnUpdate: true,
    }
  );

  // ===========================================
  // HERO SECTION RENDER
  // ===========================================

  return (
    <div className={styles.landingPage}>

      {/* SHARED SHADER BACKGROUND */}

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

            {/* COMPANY LOGO */}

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

            {/* DYNAMIC PRODUCT SCENE */}

            <div
              className={styles.scene}
              aria-hidden="true"
            >

              {(heroProducts ?? []).map(
                (product) => (
                  <div
                    key={product.id}
                    data-parallax
                    className={styles.plane}
                  >

                    <div
                      data-product
                      className={styles.product}
                    >

                      <Image
                        src={product.image_url}
                        alt=""
                        fill
                        sizes="(max-width: 767px) 180px, 270px"
                        draggable={false}
                        className={
                          styles.productImage
                        }
                      />

                    </div>

                  </div>
                )
              )}

            </div>

            {/* HERO MAIN CONTENT */}

            <div className={styles.content}>

              <div
                data-title
                className={styles.titleBlock}
              >

                {/* EYEBROW TEXT */}

                <p className={styles.eyebrow}>
                  Solusi Kemasan untuk Bisnis
                </p>

                {/* MAIN HERO HEADING */}

                <h1 className={styles.heading}>

                  {/* HEADING LINE ONE */}

                  <span
                    className={
                      styles.headingLine
                    }
                  >

                    <motion.span
                      className={
                        styles.headingText
                      }

                      initial={
                        prefersReducedMotion
                          ? false
                          : {
                              opacity: 0,
                              y: "-110%",
                            }
                      }

                      animate={{
                        opacity: 1,
                        y: "0%",
                      }}

                      transition={
                        prefersReducedMotion
                          ? {
                              duration: 0,
                            }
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

                  {/* HEADING LINE TWO */}

                  <span
                    className={
                      styles.headingLine
                    }
                  >

                    <motion.span
                      className={
                        styles.headingText
                      }

                      initial={
                        prefersReducedMotion
                          ? false
                          : {
                              opacity: 0,
                              y: "-110%",
                            }
                      }

                      animate={{
                        opacity: 1,
                        y: "0%",
                      }}

                      transition={
                        prefersReducedMotion
                          ? {
                              duration: 0,
                            }
                          : {
                              type: "spring",
                              stiffness: 50,
                              damping: 18,
                              delay: 0.24,
                            }
                      }
                    >

                      <strong
                        className={
                          styles.headingBold
                        }
                      >
                        Menguatkan
                      </strong>

                    </motion.span>

                  </span>

                  {/* HEADING LINE THREE */}

                  <span
                    className={
                      styles.headingLine
                    }
                  >

                    <motion.span
                      className={
                        styles.headingText
                      }

                      initial={
                        prefersReducedMotion
                          ? false
                          : {
                              opacity: 0,
                              y: "-110%",
                            }
                      }

                      animate={{
                        opacity: 1,
                        y: "0%",
                      }}

                      transition={
                        prefersReducedMotion
                          ? {
                              duration: 0,
                            }
                          : {
                              type: "spring",
                              stiffness: 50,
                              damping: 18,
                              delay: 0.38,
                            }
                      }
                    >

                      <em
                        className={
                          styles.headingItalic
                        }
                      >
                        Identitas
                      </em>

                      {" "}

                      <em
                        className={`${styles.headingItalic} ${styles.headingItalicNavy}`}
                      >
                        Brand Anda.
                      </em>

                    </motion.span>

                  </span>

                </h1>

                {/* HERO DESCRIPTION */}

                <p
                  className={
                    styles.description
                  }
                >
                  Kemasan untuk produk makanan, minuman,
                  dan pengiriman yang dirancang mengikuti
                  kebutuhan bisnis Anda.
                </p>

              </div>

              {/* HERO ACTION BUTTONS */}

              <nav
                data-cta
                className={styles.actions}
                aria-label="Aksi utama"
              >

                {ACTIONS.map(
                  ({
                    href,
                    label,
                    Icon,
                  }) => (

                    <a
                      key={href}
                      href={href}

                      onClick={(event) => {
                        event.preventDefault();

                        const target =
                          document.getElementById(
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

                      <span>
                        {label}
                      </span>

                    </a>

                  )
                )}

              </nav>

            </div>

            {/* SCROLL INDICATOR */}

            <div
              data-cue
              className={styles.cue}
            >
              Gulir untuk melihat lebih banyak

              <span />

            </div>

          </div>

        </section>

      </div>

    </div>
  );
}

export default HeroSection;