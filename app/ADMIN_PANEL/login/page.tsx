
"use client";

// =============================================
// BUNGKUS INDONESIA - ADMIN LOGIN
// HYBRID LIQUID GLASS EXPERIENCE
// =============================================

import {
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
  type PointerEvent as ReactPointerEvent,
} from "react";

import Image from "next/image";

import {
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  LoaderCircle,
  Check,
} from "lucide-react";

import { createClient } from "@/lib/supabase/client";

import styles from "./login.module.css";

// =============================================
// BLUE SMOKE SHADER
// =============================================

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

    float ridge =
      1.0 - abs(n * 2.0 - 1.0);

    value += ridge * amplitude;

    p = p * 2.04 + vec2(11.7, 8.3);

    amplitude *= 0.5;
  }

  return value / 0.875;
}

// =============================================
// BLUE COLOR PALETTE
// =============================================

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

// =============================================
// GENERATE SMOKE MOVEMENT
// =============================================

vec3 renderSmoke(vec2 p, vec2 uv, float time) {
  float warpX = fbm(
    p * 1.12 + vec2(time * 0.035, 2.7)
  );

  float warpY = fbm(
    p * 1.12 + vec2(4.2, -time * 0.028)
  );

  vec2 warped =
    p + (vec2(warpX, warpY) - 0.5) * 0.92;

  float cloud = fbm(
    warped * 1.55 +
    vec2(time * 0.018, -time * 0.014)
  );

  float secondary = fbm(
    warped * 2.75 +
    vec2(-time * 0.022, time * 0.016)
  );

  float ridges = ridgedFbm(
    warped * 4.15 + vec2(time * 0.012, 5.4)
  );

  float fine = fbm(
    warped * 7.0 + vec2(-time * 0.018, 8.1)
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

  density = clamp(
    density +
    smoothstep(0.28, 0.92, edgeDistance) * 0.13,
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
    ribbon * 0.24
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

  return color * (0.975 + cloud * 0.055);
}

void main() {
  vec2 uv =
    gl_FragCoord.xy / u_resolution.xy;

  vec2 p = (
    gl_FragCoord.xy -
    0.5 * u_resolution.xy
  ) / min(
    u_resolution.x,
    u_resolution.y
  );

  p *= 1.42;

  vec3 color =
    renderSmoke(p, uv, u_time * 0.62);

  vec2 centerPoint =
    (uv - vec2(0.50, 0.49)) *
    vec2(1.0, 0.88);

  float centerMask =
    1.0 - smoothstep(
      0.12,
      0.78,
      length(centerPoint)
    );

  color = mix(
    color,
    vec3(0.975, 0.984, 0.992),
    centerMask * 0.88
  );

  color +=
    (hash21(gl_FragCoord.xy) - 0.5) * 0.010;

  gl_FragColor = vec4(
    clamp(color, 0.0, 1.0),
    1.0
  );
}
`;

// =============================================
// WEBGL SHADER COMPILER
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
      gl.getShaderInfoLog(shader)
    );

    gl.deleteShader(shader);

    return null;
  }

  return shader;
}

// =============================================
// SMOKE SHADER BACKGROUND COMPONENT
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
      if (vertex) gl.deleteShader(vertex);
      if (fragment) gl.deleteShader(fragment);

      canvas.style.display = "none";
      return;
    }

    const program = gl.createProgram();

    if (!program) {
      gl.deleteShader(vertex);
      gl.deleteShader(fragment);

      canvas.style.display = "none";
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
        gl.getProgramInfoLog(program)
      );

      gl.deleteProgram(program);
      gl.deleteShader(vertex);
      gl.deleteShader(fragment);

      canvas.style.display = "none";
      return;
    }

    gl.useProgram(program);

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

    const buffer = gl.createBuffer();

    if (
      positionLocation < 0 ||
      resolutionLocation === null ||
      timeLocation === null ||
      !buffer
    ) {
      if (buffer) gl.deleteBuffer(buffer);

      gl.deleteProgram(program);
      gl.deleteShader(vertex);
      gl.deleteShader(fragment);

      canvas.style.display = "none";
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
        -1, 3,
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

    let frame = 0;
    let elapsed = 0;
    let previous = 0;
    let lastRender = 0;
    let running = false;
    let contextLost = false;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    // =========================================
    // RESIZE CANVAS
    // =========================================

    const resize = () => {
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
    // DRAW WEBGL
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
        elapsed
      );

      gl.drawArrays(
        gl.TRIANGLES,
        0,
        3
      );
    };

    const stop = () => {
      running = false;

      cancelAnimationFrame(frame);
    };

    const render = (
      timestamp: number
    ) => {
      if (
        !running ||
        document.hidden ||
        contextLost
      ) {
        return;
      }

      if (
        timestamp - lastRender <
        1000 / 24
      ) {
        frame =
          requestAnimationFrame(render);

        return;
      }

      if (previous) {
        elapsed += Math.min(
          (timestamp - previous) / 1000,
          0.05
        );
      }

      previous = timestamp;
      lastRender = timestamp;

      draw();

      frame =
        requestAnimationFrame(render);
    };

    const start = () => {
      if (
        running ||
        document.hidden ||
        contextLost ||
        reducedMotion
      ) {
        return;
      }

      running = true;
      previous = 0;
      lastRender = 0;

      frame =
        requestAnimationFrame(render);
    };

    const onVisibility = () => {
      if (document.hidden) {
        stop();
      } else if (!contextLost) {
        resize();
        draw();
        start();
      }
    };

    const onResize = () => {
      resize();

      if (!document.hidden) {
        draw();
      }
    };

    const onContextLost = (
      event: Event
    ) => {
      event.preventDefault();

      contextLost = true;

      stop();

      canvas.style.display = "none";
    };

    resize();
    draw();
    start();

    const observer =
      new ResizeObserver(onResize);

    observer.observe(canvas);

    window.addEventListener(
      "resize",
      onResize
    );

    document.addEventListener(
      "visibilitychange",
      onVisibility
    );

    canvas.addEventListener(
      "webglcontextlost",
      onContextLost
    );

    return () => {
      stop();

      observer.disconnect();

      window.removeEventListener(
        "resize",
        onResize
      );

      document.removeEventListener(
        "visibilitychange",
        onVisibility
      );

      canvas.removeEventListener(
        "webglcontextlost",
        onContextLost
      );

      if (!gl.isContextLost()) {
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
// LIQUID GLASS PANEL
// =============================================

type Ripple = {
  x: number;
  y: number;
  radius: number;
  opacity: number;
};

function LiquidGlassPanel({
  children,
}: {
  children: ReactNode;
}) {
  const filterId =
    useId().replace(/:/g, "");

  const panelRef =
    useRef<HTMLDivElement>(null);

  const canvasRef =
    useRef<HTMLCanvasElement>(null);

  const displacementRef =
    useRef<SVGFEDisplacementMapElement>(null);

  // ===========================================
  // INTERACTIVE POINTER REFLECTION
  // ===========================================

  const handlePointerMove = (
    event: ReactPointerEvent<HTMLDivElement>
  ) => {
    const rect =
      event.currentTarget.getBoundingClientRect();

    if (!rect.width || !rect.height) {
      return;
    }

    const x =
      ((event.clientX - rect.left) /
        rect.width) * 100;

    const y =
      ((event.clientY - rect.top) /
        rect.height) * 100;

    event.currentTarget.style.setProperty(
      "--pointer-x",
      `${x}%`
    );

    event.currentTarget.style.setProperty(
      "--pointer-y",
      `${y}%`
    );
  };

  useEffect(() => {
    const panel = panelRef.current;
    const canvas = canvasRef.current;

    const ctx =
      canvas?.getContext("2d");

    const displacement =
      displacementRef.current;

    if (
      !panel ||
      !canvas ||
      !ctx ||
      !displacement
    ) {
      return;
    }

    const reducedMotion =
      window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      );

    const ripples: Ripple[] = [];

    let frame: number | null = null;
    let intensity = 0;
    let target = 0;
    let width = 0;
    let height = 0;
    let lastPointer = 0;

    // =========================================
    // RESIZE RIPPLE CANVAS
    // =========================================

    const resize = () => {
      width = panel.clientWidth;
      height = panel.clientHeight;

      const dpr = Math.min(
        window.devicePixelRatio || 1,
        2
      );

      canvas.width =
        Math.round(width * dpr);

      canvas.height =
        Math.round(height * dpr);

      ctx.setTransform(
        dpr,
        0,
        0,
        dpr,
        0,
        0
      );
    };

    // =========================================
    // WATER RIPPLE ANIMATION
    // =========================================

    const animate = () => {
      frame = null;

      intensity +=
        (target - intensity) * 0.12;

      target *= 0.94;

      displacement.setAttribute(
        "scale",
        intensity.toFixed(2)
      );

      ctx.clearRect(
        0,
        0,
        width,
        height
      );

      for (
        let i = ripples.length - 1;
        i >= 0;
        i--
      ) {
        const ripple = ripples[i];

        ripple.radius += 3.5;
        ripple.opacity *= 0.96;

        ctx.beginPath();

        ctx.arc(
          ripple.x,
          ripple.y,
          ripple.radius,
          0,
          Math.PI * 2
        );

        ctx.strokeStyle =
          `rgba(255,255,255,${ripple.opacity})`;

        ctx.lineWidth = 1.5;
        ctx.stroke();

        if (ripple.radius > 15) {
          ctx.beginPath();

          ctx.arc(
            ripple.x,
            ripple.y,
            ripple.radius * 0.65,
            0,
            Math.PI * 2
          );

          ctx.strokeStyle =
            `rgba(255,255,255,${ripple.opacity * 0.45})`;

          ctx.lineWidth = 1;
          ctx.stroke();
        }

        if (
          ripple.opacity < 0.005 ||
          ripple.radius >
            Math.hypot(width, height)
        ) {
          ripples.splice(i, 1);
        }
      }

      if (
        ripples.length ||
        intensity > 0.05 ||
        target > 0.05
      ) {
        frame =
          requestAnimationFrame(animate);
      } else {
        displacement.setAttribute(
          "scale",
          "0"
        );

        intensity = 0;
        target = 0;

        ctx.clearRect(
          0,
          0,
          width,
          height
        );
      }
    };

    // =========================================
    // TRIGGER WATER RIPPLE
    // =========================================

    const triggerRipple = (
      event: PointerEvent,
      strong: boolean
    ) => {
      if (reducedMotion.matches) {
        return;
      }

      const rect =
        canvas.getBoundingClientRect();

      if (!rect.width || !rect.height) {
        return;
      }

      target = strong ? 24 : 14;

      if (ripples.length >= 24) {
        ripples.shift();
      }

      ripples.push({
        x:
          (event.clientX - rect.left) *
          (width / rect.width),

        y:
          (event.clientY - rect.top) *
          (height / rect.height),

        radius: 4,

        opacity:
          strong ? 0.65 : 0.35,
      });

      if (frame === null) {
        frame =
          requestAnimationFrame(animate);
      }
    };

    const onPointerDown = (
      event: PointerEvent
    ) => {
      triggerRipple(event, true);
    };

    const onPointerMove = (
      event: PointerEvent
    ) => {
      if (
        (event.buttons & 1) === 0
      ) {
        return;
      }

      if (
        performance.now() -
          lastPointer <
        55
      ) {
        return;
      }

      lastPointer =
        performance.now();

      triggerRipple(event, false);
    };

    resize();

    const observer =
      new ResizeObserver(resize);

    observer.observe(panel);

    panel.addEventListener(
      "pointerdown",
      onPointerDown
    );

    panel.addEventListener(
      "pointermove",
      onPointerMove
    );

    return () => {
      observer.disconnect();

      if (frame !== null) {
        cancelAnimationFrame(frame);
      }

      displacement.setAttribute(
        "scale",
        "0"
      );

      panel.removeEventListener(
        "pointerdown",
        onPointerDown
      );

      panel.removeEventListener(
        "pointermove",
        onPointerMove
      );
    };
  }, []);

  return (
    <div
      ref={panelRef}
      className={styles.glassCard}
      onPointerMove={handlePointerMove}
      onPointerLeave={(event) => {
        event.currentTarget.style.setProperty(
          "--pointer-x",
          "50%"
        );

        event.currentTarget.style.setProperty(
          "--pointer-y",
          "0%"
        );
      }}
    >
      {/* SVG LIQUID DISTORTION FILTER */}

      <svg
        width="0"
        height="0"
        className={styles.filterDefinition}
        aria-hidden="true"
      >
        <defs>
          <filter
            id={filterId}
            x="-20%"
            y="-20%"
            width="140%"
            height="140%"
          >
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.015 0.022"
              numOctaves="2"
              result="noise"
            />

            <feDisplacementMap
              ref={displacementRef}
              in="SourceGraphic"
              in2="noise"
              scale="0"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      {/* GLASS SURFACE */}

      <div
        className={styles.glassSurface}
        style={{
          filter: `url(#${filterId})`,
        }}
        aria-hidden="true"
      />

      {/* WATER RIPPLE CANVAS */}

      <canvas
        ref={canvasRef}
        className={styles.rippleCanvas}
        aria-hidden="true"
      />

      {/* CARD CONTENT */}

      <div className={styles.cardContent}>
        {children}
      </div>
    </div>
  );
}

// =============================================
// ADMIN LOGIN PAGE
// SUPABASE AUTHENTICATION
// =============================================

export default function AdminLoginPage() {
  // ===========================================
  // LOGIN FORM STATE
  // ===========================================

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] =
    useState(false);

  const [isSubmitting, setIsSubmitting] =
    useState(false);

  const [errorMessage, setErrorMessage] =
    useState("");

  const [isSuccess, setIsSuccess] =
    useState(false);

  // ===========================================
  // AUTOFILL PROTECTION
  // Input dibuka setelah pengguna fokus.
  // ===========================================

  const [emailEditable, setEmailEditable] =
    useState(false);

  const [
    passwordEditable,
    setPasswordEditable,
  ] = useState(false);

  // ===========================================
  // FORM REFERENCES
  // ===========================================

  const formRef =
    useRef<HTMLFormElement>(null);

  const emailRef =
    useRef<HTMLInputElement>(null);

  const passwordRef =
    useRef<HTMLInputElement>(null);

  const successTimer =
    useRef<ReturnType<typeof setTimeout> | null>(
      null
    );

  const submittingRef = useRef(false);

  const requestVersionRef = useRef(0);

  // ===========================================
  // AUTO RESET LOGIN FORM
  // ===========================================

  useEffect(() => {
    const resetLoginForm = () => {
      // Abaikan respons login lama
      // setelah halaman di-reset.

      requestVersionRef.current += 1;

      // Lepaskan fokus dari input yang aktif.

      if (
        document.activeElement ===
        emailRef.current
      ) {
        emailRef.current?.blur();
      }

      if (
        document.activeElement ===
        passwordRef.current
      ) {
        passwordRef.current?.blur();
      }

      // Reset HTML form.

      formRef.current?.reset();

      // Reset seluruh React state.

      setEmail("");
      setPassword("");

      setShowPassword(false);
      setErrorMessage("");
      setIsSubmitting(false);
      setIsSuccess(false);

      setEmailEditable(false);
      setPasswordEditable(false);

      submittingRef.current = false;

      // Pastikan nilai pada DOM juga kosong.

      if (emailRef.current) {
        emailRef.current.value = "";
      }

      if (passwordRef.current) {
        passwordRef.current.value = "";
        passwordRef.current.type = "password";
      }

      // Bersihkan redirect lama.

      if (successTimer.current !== null) {
        clearTimeout(successTimer.current);

        successTimer.current = null;
      }
    };

    // Reset ketika halaman pertama kali dimuat.

    resetLoginForm();

    // Reset ketika halaman dipulihkan
    // melalui Back atau Forward browser.

    const handlePageShow = (
      event: PageTransitionEvent
    ) => {
      if (event.persisted) {
        resetLoginForm();
      }
    };

    window.addEventListener(
      "pageshow",
      handlePageShow
    );

    return () => {
      requestVersionRef.current += 1;

      window.removeEventListener(
        "pageshow",
        handlePageShow
      );

      if (successTimer.current !== null) {
        clearTimeout(successTimer.current);

        successTimer.current = null;
      }
    };
  }, []);

  // ===========================================
  // HANDLE LOGIN
  // ===========================================

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (
      submittingRef.current ||
      isSubmitting ||
      isSuccess
    ) {
      return;
    }

    // Validasi form.

    if (!email.trim() || !password) {
      setErrorMessage(
        "Please enter your email and password."
      );

      return;
    }

    submittingRef.current = true;

    setIsSubmitting(true);
    setErrorMessage("");
    setShowPassword(false);

    const requestVersion =
      ++requestVersionRef.current;

    const isCurrentRequest = () =>
      requestVersion ===
      requestVersionRef.current;

    let authenticated = false;

    try {
      const supabase = createClient();

      // =======================================
      // SUPABASE EMAIL/PASSWORD LOGIN
      // =======================================

      const { data, error } =
        await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

      // =======================================
      // AUTHENTICATION VALIDATION
      // =======================================

      if (error || !data.user) {
        if (isCurrentRequest()) {
          setErrorMessage(
            "Unable to sign in. Please check your credentials."
          );
        }

        return;
      }

      // =======================================
      // SUPER ADMIN ROLE VALIDATION
      // =======================================

      if (
        data.user.app_metadata?.role !==
        "super_admin"
      ) {
        await supabase.auth.signOut({
          scope: "local",
        });

        if (isCurrentRequest()) {
          setErrorMessage(
            "Access denied. Administrator account required."
          );
        }

        return;
      }

      // Jangan jalankan animasi atau redirect
      // dari permintaan login yang sudah usang.

      if (!isCurrentRequest()) {
        return;
      }

      // =======================================
      // SUCCESS STATE
      // =======================================

      authenticated = true;

      setIsSuccess(true);

      // Hapus password setelah autentikasi
      // berhasil agar tidak tertinggal di form.

      setPassword("");
      setShowPassword(false);

      if (passwordRef.current) {
        passwordRef.current.value = "";
      }

      // =======================================
      // REDIRECT TO ADMIN DASHBOARD
      // =======================================

      successTimer.current = setTimeout(
        () => {
          if (isCurrentRequest()) {
            window.location.replace(
              "/admin/dashboard"
            );
          }
        },
        1100
      );
    } catch (error) {
      console.error(
        "Admin login error:",
        error
      );

      if (isCurrentRequest()) {
        setErrorMessage(
          "Something went wrong. Please try again."
        );
      }
    } finally {
      if (
        isCurrentRequest() &&
        !authenticated
      ) {
        submittingRef.current = false;

        setIsSubmitting(false);
      }
    }
  };

  // ===========================================
  // PAGE RENDER
  // ===========================================

  return (
    <main
      className={
        styles.landingPage
      }
    >
      {/* BLUE SMOKE BACKGROUND */}

      <div
        className={styles.sharedBackground}
        aria-hidden="true"
      >
        <SmokeShaderBackground />
      </div>

      <div className={styles.landingContent}>
        <div className={styles.screen}>
          <LiquidGlassPanel>

            {/* BRAND LOGO */}

            <div className={styles.brand}>
              <Image
                src="/images/brand/logo_bungkus.png"
                alt="Bungkus Indonesia"
                width={440}
                height={180}
                priority
                className={styles.brandLogo}
              />
            </div>

            {/* LOGIN HEADING */}

            <h1 className={styles.heading}>
              Welcome back.
            </h1>

            <p className={styles.description}>
              Your workspace, securely within reach.
            </p>

            {/* =================================
                LOGIN FORM
                ================================= */}

            <form
              ref={formRef}
              className={styles.form}
              onSubmit={handleSubmit}
              autoComplete="off"
              aria-busy={isSubmitting}
            >
              {/* =================================
                  EMAIL FIELD
                  ================================= */}

              <div className={styles.field}>
                <label
                  htmlFor="admin-email"
                  className={styles.label}
                >
                  EMAIL ADDRESS
                </label>

                <div className={styles.inputWrap}>
                  <input
                    ref={emailRef}
                    id="admin-email"
                    type="email"
                    name="email"
                    value={email}
                    readOnly={!emailEditable}
                    onFocus={() => {
                      setEmailEditable(true);
                    }}
                    onChange={(event) => {
                      setEmail(
                        event.target.value
                      );

                      setErrorMessage("");
                    }}
                    placeholder="Enter your email"
                    autoComplete="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    className={styles.input}
                    disabled={
                      isSubmitting ||
                      isSuccess
                    }
                    required
                  />
                </div>
              </div>

              {/* =================================
                  PASSWORD FIELD
                  ================================= */}

              <div className={styles.field}>
                <label
                  htmlFor="admin-password"
                  className={styles.label}
                >
                  PASSWORD
                </label>

                <div className={styles.inputWrap}>
                  <input
                    ref={passwordRef}
                    id="admin-password"
                    type={
                      showPassword
                        ? "text"
                        : "password"
                    }
                    name="password"
                    value={password}
                    readOnly={!passwordEditable}
                    onFocus={() => {
                      setPasswordEditable(true);
                    }}
                    onChange={(event) => {
                      setPassword(
                        event.target.value
                      );

                      setErrorMessage("");
                    }}
                    placeholder="Enter your password"
                    autoComplete="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    className={
                      `${styles.input} ${styles.passwordInput}`
                    }
                    disabled={
                      isSubmitting ||
                      isSuccess
                    }
                    required
                  />

                  {/* SHOW / HIDE PASSWORD */}

                  <button
                    type="button"
                    className={styles.passwordToggle}
                    onClick={() => {
                      setShowPassword(
                        (previous) => !previous
                      );
                    }}
                    disabled={
                      isSubmitting ||
                      isSuccess
                    }
                    aria-label={
                      showPassword
                        ? "Hide password"
                        : "Show password"
                    }
                    aria-pressed={showPassword}
                  >
                    {showPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>
              </div>

              {/* =================================
                  AUTHENTICATION FEEDBACK
                  ================================= */}

              <div
                className={styles.feedbackSlot}
                aria-live="polite"
              >
                {/* ERROR MESSAGE */}

                {errorMessage && (
                  <p
                    className={styles.error}
                    role="alert"
                  >
                    <span>
                      {errorMessage}
                    </span>
                  </p>
                )}

                {/* SUCCESS MESSAGE */}

                {isSuccess && (
                  <p
                    className={styles.successMessage}
                    role="status"
                  >
                    <span
                      className={styles.successIcon}
                    >
                      <Check
                        size={15}
                        strokeWidth={2.5}
                      />
                    </span>

                    Identity verified. Opening your workspace...
                  </p>
                )}
              </div>

              {/* =================================
                  SIGN IN BUTTON
                  ================================= */}

              <button
                type="submit"
                className={styles.primaryButton}
                disabled={
                  isSubmitting ||
                  isSuccess ||
                  !email.trim() ||
                  !password
                }
              >
                {isSuccess ? (
                  <>
                    <span
                      className={styles.successIcon}
                    >
                      <Check size={18} />
                    </span>

                    Access granted
                  </>
                ) : isSubmitting ? (
                  <>
                    <LoaderCircle
                      className={styles.spinner}
                      size={18}
                    />

                    Verifying access...
                  </>
                ) : (
                  <>
                    Sign In

                    <ArrowRight size={17} />
                  </>
                )}
              </button>
            </form>

            {/* =================================
                SECURITY FOOTER
                ================================= */}

            <div className={styles.security}>
              <ShieldCheck size={16} />

              <span>
                Secure administrator access
              </span>
            </div>
          </LiquidGlassPanel>
        </div>
      </div>
    </main>
  );
}
