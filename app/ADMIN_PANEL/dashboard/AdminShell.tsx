
"use client";

import {
  useEffect,
  useState,
  useRef,
  type ReactNode,
} from "react";

import {
  usePathname,
  useRouter,
} from "next/navigation";


import {
  MotionConfig,
  motion,
} from "motion/react";

import { LoaderCircle } from "lucide-react";

import { createClient } from "@/lib/supabase/client";

import AdminSidebar from "./AdminSidebar";
import AdminHeader from "./AdminHeader";

import styles from "./dashboard.module.css";

// ===========================================
// BLUE SMOKE SHADER
// ===========================================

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

// ===========================================
// BLUE COLOR PALETTE
// ===========================================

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

// ===========================================
// SMOKE ANIMATION
// ===========================================

vec3 renderSmoke(vec2 p, vec2 uv, float time) {

  float warpX = fbm(
    p * 1.12 + vec2(time * 0.035, 2.7)
  );

  float warpY = fbm(
    p * 1.12 + vec2(4.2, -time * 0.028)
  );

  vec2 warped = p +
    (vec2(warpX, warpY) - 0.5) * 0.92;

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

  vec3 color = renderSmoke(
    p,
    uv,
    u_time * 0.62
  );

  vec2 centerPoint =
    (uv - vec2(0.50, 0.49)) *
    vec2(1.0, 0.88);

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

  // Subtle film grain

  color += (
    hash21(gl_FragCoord.xy) - 0.5
  ) * 0.010;

  gl_FragColor = vec4(
    clamp(color, 0.0, 1.0),
    1.0
  );
}
`;

// ===========================================
// WEBGL SHADER COMPILER
// ===========================================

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
      "Shader compilation error:",
      gl.getShaderInfoLog(shader)
    );

    gl.deleteShader(shader);

    return null;
  }

  return shader;
}

// ===========================================
// SHARED ADMIN BACKGROUND
// ===========================================

function SmokeShaderBackground() {
  const canvasRef =
    useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;

    if (!canvas) return;

    canvas.style.visibility = "hidden";

    const gl = canvas.getContext("webgl", {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "low-power",
    });

    if (!gl) return;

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

      return;
    }

    const program = gl.createProgram();

    if (!program) {
      gl.deleteShader(vertex);
      gl.deleteShader(fragment);

      return;
    }

    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);

    gl.deleteShader(vertex);
    gl.deleteShader(fragment);

    if (
      !gl.getProgramParameter(
        program,
        gl.LINK_STATUS
      )
    ) {
      gl.deleteProgram(program);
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

    if (!buffer || positionLocation < 0) {
      if (buffer) gl.deleteBuffer(buffer);

      gl.deleteProgram(program);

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
         1, -1,
        -1,  1,
        -1,  1,
         1, -1,
         1,  1,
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

    let animationFrame = 0;
    let lastFrame = 0;
    let elapsedTime = 0;
    let contextLost = false;

    const frameInterval = 1000 / 30;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );

    // =====================================
    // RESPONSIVE WEBGL RESOLUTION
    // =====================================

    const resize = () => {
      if (contextLost) return;

      const width = Math.max(
        1,
        canvas.clientWidth
      );

      const height = Math.max(
        1,
        canvas.clientHeight
      );

      const dpr = Math.min(
        window.devicePixelRatio || 1,
        1.5
      );

      const pixelLimit = 2500000;

      const scale = Math.min(
        dpr,
        Math.sqrt(
          pixelLimit / (width * height)
        )
      );

      canvas.width = Math.max(
        1,
        Math.floor(width * scale)
      );

      canvas.height = Math.max(
        1,
        Math.floor(height * scale)
      );

      gl.viewport(
        0,
        0,
        canvas.width,
        canvas.height
      );

      gl.uniform2f(
        resolutionLocation,
        canvas.width,
        canvas.height
      );

      gl.uniform1f(
        timeLocation,
        elapsedTime
      );

      gl.drawArrays(
        gl.TRIANGLES,
        0,
        6
      );
    };

    // =====================================
    // BACKGROUND ANIMATION
    // =====================================

    const render = (now: number) => {
      if (contextLost) return;

      animationFrame =
        requestAnimationFrame(render);

      if (
        document.hidden ||
        reducedMotion.matches
      ) {
        lastFrame = 0;
        return;
      }

      if (lastFrame === 0) {
        lastFrame = now;
        return;
      }

      const delta = now - lastFrame;

      if (delta < frameInterval) return;

      lastFrame = now;

      elapsedTime +=
        Math.min(delta, 100) / 1000;

      gl.uniform1f(
        timeLocation,
        elapsedTime
      );

      gl.drawArrays(
        gl.TRIANGLES,
        0,
        6
      );
    };

    // Use the CSS fallback if WebGL is lost.

    const handleContextLost = () => {
      contextLost = true;

      cancelAnimationFrame(
        animationFrame
      );

      canvas.style.visibility = "hidden";
    };

    resize();

    canvas.style.visibility = "visible";

    animationFrame =
      requestAnimationFrame(render);

    window.addEventListener(
      "resize",
      resize
    );

    canvas.addEventListener(
      "webglcontextlost",
      handleContextLost
    );

    const handleVisibilityChange = () => {
      lastFrame = 0;
    };

    document.addEventListener(
      "visibilitychange",
      handleVisibilityChange
    );

    return () => {
      cancelAnimationFrame(
        animationFrame
      );

      window.removeEventListener(
        "resize",
        resize
      );

      canvas.removeEventListener(
        "webglcontextlost",
        handleContextLost
      );

      document.removeEventListener(
        "visibilitychange",
        handleVisibilityChange
      );

      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    };

  }, []);

  return (
    <div
      className={styles.ambientBackground}
      aria-hidden="true"
    >
      <canvas ref={canvasRef} />
    </div>
  );
}

// ===========================================
// ADMIN SHELL PROPS
// ===========================================

interface AdminShellProps {
  children: ReactNode;
}

// ===========================================
// ADMIN SHELL
// ===========================================

export default function AdminShell({
  children,
}: AdminShellProps) {
  const router = useRouter();
  const pathname = usePathname();

  const [email, setEmail] =
    useState<string | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [loggingOut, setLoggingOut] =
    useState(false);

  const [error, setError] = useState("");

  const logoutLock = useRef(false);

  // ===========================================
  // ACTIVE NAVIGATION
  // ===========================================

  const currentPath =
    (pathname ?? "").toLowerCase();

  const active =
    currentPath.includes("/dashboard/content")
      ? "content"
      : currentPath.includes("/dashboard/orders")
        ? "orders"
        : "dashboard";

  // ===========================================
  // AUTHENTICATION CHECK
  // ===========================================

  useEffect(() => {
    let cancelled = false;
    let sessionVersion = 0;

    const supabase = createClient();

    const checkAdmin = async () => {
      const currentVersion = ++sessionVersion;

      const isCurrent = () =>
        !cancelled &&
        currentVersion === sessionVersion;

      try {
        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();

        if (!isCurrent()) return;

        if (authError || !user) {
          setEmail(null);

          router.replace("/admin/login");

          return;
        }

        if (
          user.app_metadata?.role !== "super_admin"
        ) {
          setEmail(null);

          await supabase.auth.signOut({
            scope: "local",
          });

          if (isCurrent()) {
            router.replace("/admin/login");
          }

          return;
        }

        setEmail(user.email ?? "");
        setLoading(false);
      } catch {
        if (isCurrent()) {
          setEmail(null);
          setLoading(false);

          setError(
            "Unable to verify your session."
          );
        }
      }
    };

    void checkAdmin();

    const handlePageShow = (
      event: PageTransitionEvent
    ) => {
      if (event.persisted) {
        setLoading(true);
        setEmail(null);
        setError("");

        void checkAdmin();
      }
    };

    window.addEventListener(
      "pageshow",
      handlePageShow
    );

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(
      (event) => {
        if (
          event === "SIGNED_OUT" &&
          !cancelled
        ) {
          sessionVersion += 1;

          setEmail(null);

          router.replace("/admin/login");
        }
      }
    );

    return () => {
      cancelled = true;
      sessionVersion += 1;

      subscription.unsubscribe();

      window.removeEventListener(
        "pageshow",
        handlePageShow
      );
    };
  }, [router]);

  // ===========================================
  // LOGOUT
  // ===========================================

  const handleLogout = async () => {
    if (logoutLock.current) return;

    logoutLock.current = true;

    setLoggingOut(true);
    setError("");

    try {
      const supabase = createClient();

      const { error: logoutError } =
        await supabase.auth.signOut({
          scope: "local",
        });

      if (logoutError) {
        throw logoutError;
      }

      setEmail(null);

      window.location.replace("/admin/login");
    } catch {
      setError(
        "Unable to sign out. Please try again."
      );

      setLoggingOut(false);

      logoutLock.current = false;
    }
  };

  // ===========================================
  // WORKSPACE RENDER
  // ===========================================

  return (
    <MotionConfig reducedMotion="user">
      <div
        className={styles.adminRoot}
      >
        {/* Blue Smoke Shader Background */}

        <SmokeShaderBackground />

        {/* Authentication loading */}

        {loading || email === null ? (
          <div className={styles.authScreen}>
            {error ? (
              <div className={styles.authMessage}>
                <p role="alert">{error}</p>

                <button
                  type="button"
                  className={styles.primaryButton}
                  onClick={() =>
                    window.location.reload()
                  }
                >
                  Try Again
                </button>
              </div>
            ) : (
              <>
                <LoaderCircle
                  size={28}
                  className={styles.spinner}
                />

                <p>
                  Verifying administrator access...
                </p>
              </>
            )}
          </div>
        ) : (
          <div className={styles.workspace}>
            <AdminHeader
              active={active}
              email={email}
            />

            <div className={styles.workspaceBody}>
              <AdminSidebar
                active={active}
                onLogout={handleLogout}
                loggingOut={loggingOut}
              />

              <motion.main
                key={pathname}
                className={styles.mainContent}
                initial={{
                  opacity: 0,
                  y: 12,
                }}
                animate={{
                  opacity: 1,
                  y: 0,
                }}
                transition={{
                  duration: 0.5,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                {error && (
                  <p
                    className={styles.errorBanner}
                    role="alert"
                  >
                    {error}
                  </p>
                )}

                {children}
              </motion.main>
            </div>
          </div>
        )}
      </div>
    </MotionConfig>
  );
}
