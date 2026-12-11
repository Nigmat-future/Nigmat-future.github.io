import { useEffect, useRef, useState } from "react";
import { mulberry32, gauss } from "../lib/random";
import { buildPoints } from "./CellField";
import { scores } from "../data/works";
import { useChinese } from "../lib/language";

// Procedural illustrations. These coordinates are not patient measurements.
function surface(kind: number, count: number) {
  const rand = mulberry32(1997 + kind);
  const points = new Float32Array(count * 10);
  const atlas = buildPoints(),
    jitter = mulberry32(76);
  const { sin, cos, sqrt } = Math;
  for (let i = 0; i < count; i++) {
    const a = rand() * Math.PI * 2,
      t = rand() * 2 - 1,
      r = sqrt(1 - t * t);
    let x = r * cos(a),
      y = t,
      z = r * sin(a);
    const fuzz = rand(),
      grain = gauss(rand);
    const drift = fuzz < 0.035 ? rand() ** 2 * 1.15 : fuzz < 0.14 ? rand() ** 3 * 0.14 : 0;
    const u = x + 0.22 * sin(y * 4 + z * 3) + 0.08 * sin(z * 8 - x * 4);
    const v = y + 0.14 * cos(4 * z - 3 * x) + 0.09 * sin(x * 7 + y * 5);
    const h = sin(u * 6 + z * 4) + 0.75 * cos(v * 7 - u * 3) + 0.45 * sin(13 * z + u * 9 + v * 4);
    const ridge =
      sin(19 * u + 13 * v + 7 * z + 2 * h) + cos(17 * v - 12 * z + 3 * h) + sin(27 * z - 9 * u + 2 * h);
    const fine = sin(57 * u + 14 * v + 9 * h + ridge) * sin(46 * v + 23 * z - 2 * ridge);
    const fold = 0.067 * h + 0.023 * ridge + 0.018 * fine;
    let size = 1 + (kind === 1 ? 0.2 : 1) * fold + grain * 0.012 + drift;
    if (kind === 1) {
      const disk = 1 - z * z;
      const height = z * (0.22 + disk * 1.04);
      const b = y;
      y = 0.65 * b + 0.76 * height;
      z = 0.76 * b - 0.65 * height;
      x *= 1.07;
    } else if (kind === 2) {
      x *= 1.05;
      y += 0.22 * sin(x * 3.9);
      size -= 0.26 * Math.exp(-((x - 0.33) ** 2 + (y + 0.44) ** 2) * 4);
    }
    const inside = rand() < 0.19;
    if (inside) size *= 0.71 + fold * 0.56;
    const shine = 0.23 + 0.59 * rand() ** 2;
    const shade = 0.74 + 0.34 * h + 0.22 * ridge + 0.18 * fine;
    const glow = (inside ? 0.19 : 1) * shine * Math.max(0.075, shade) * (drift > 0.06 ? 0.47 : 1);
    const width = (0.65 + rand() ** 2 * 1.26) * (fuzz < 0.013 ? 2.15 : 1);
    const j = i * 10;
    points[j] = x * size;
    points[j + 1] = y * size;
    points[j + 2] = z * size;
    points[j + 3] = glow;
    points[j + 4] = width;
    points[j + 5] = rand();
    // Each cloud centre is one simulated cell. The last frame uses the six pooled scores from the project repository.
    const cell = atlas[i % atlas.length],
      state = i % scores.length;
    points[j + 6] = cell.tx * 1.13 + x * 0.008;
    points[j + 7] = cell.ty * 1.13 + y * 0.008;
    points[j + 8] = (state - 2.5) / 3 + (jitter() - 0.5) * 0.21;
    points[j + 9] = 0.8 - 1.55 * scores[state][0] * jitter();
  }
  return points;
}

const vertex = `
attribute vec3 pos, style;
attribute vec4 target;
uniform vec4 view;
uniform vec4 pointer;
uniform float paper;
varying vec4 color;
void main(){
  float a=view.x;
  vec3 p=vec3(pos.x*cos(a)-pos.z*sin(a),pos.y,pos.z*cos(a)+pos.x*sin(a));
  float b=view.y;
  p.yz=mat2(cos(b),sin(b),-sin(b),cos(b))*p.yz;
  float bright=clamp(-p.y*.57-p.x*.48+p.z*.46+.45,0.,1.);
  float rim=1.-smoothstep(0.,.53,abs(p.z));
  float k=(.52+bright*1.15+rim*.72)*(p.z<0.?.48:1.);
  float z=p.z;
  vec2 xy=p.xy*(1.+z*.055);
  vec2 d=xy-pointer.xy;
  float lens=1.-smoothstep(0.,.32,length(d));
  xy+=d*lens*.42;
  float m=min(1.,pointer.z);
  float bars=max(0.,pointer.z-1.);
  xy=mix(mix(xy,target.xy,m),target.zw,bars);
  gl_Position=vec4(xy.x*view.z,-xy.y*view.w,0.,1.);
  gl_PointSize=max(1.,style.y*pointer.w*(1.+.23*z+1.2*lens));
  vec3 c=mix(vec3(.96,.13,.065),vec3(1.,.32,.15),bright);
  c=mix(c,vec3(1.,.84,.66),smoothstep(.68,1.0,bright)*(.15+.59*style.z));
  float highlight=step(.68,-target.z)+1.-step(.12,abs(target.z-.5));
  c=mix(c,mix(vec3(.55,.46,.4),vec3(1.,.14,.05),highlight),bars);
  vec3 day=vec3(.11,.73,.85)+(.3-bright)*.2;
  c=mix(c,mix(day,mix(vec3(.4),vec3(.1,.78,.88),highlight),bars),paper);
  color=vec4(c,min(1.,style.x*k*(1.+lens))*(1.-m*.45+bars*.11));
}`;
const fragment = `
precision mediump float;
varying vec4 color;
void main(){
  float l=length(gl_PointCoord-.5);
  gl_FragColor=vec4(color.rgb,color.a*(1.-smoothstep(.12,.5,l)));
}`;

function gpu(gl: WebGLRenderingContext, points: Float32Array) {
  const program = gl.createProgram()!;
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader) ?? "shader");
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error("WebGL link");
  gl.useProgram(program);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, points, gl.STATIC_DRAW);
  ["pos", "style", "target"].forEach((name, i) => {
    const idx = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(idx);
    gl.vertexAttribPointer(idx, i === 2 ? 4 : 3, gl.FLOAT, false, 40, 12 * i);
  });
  gl.enable(gl.BLEND);
  const view = gl.getUniformLocation(program, "view"),
    pointer = gl.getUniformLocation(program, "pointer"),
    paper = gl.getUniformLocation(program, "paper");
  return {
    dispose() {
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    },
    draw(
      w: number,
      h: number,
      s: number,
      a: number,
      b: number,
      px: number,
      py: number,
      m: number,
      light: boolean,
    ) {
      gl.viewport(0, 0, w, h);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE, gl.ONE, gl.ONE);
      gl.uniform4f(view, a, b, (s * 2) / w, (s * 2) / h);
      gl.uniform4f(pointer, px, py, m, Math.max(1.4, s / 147));
      gl.uniform1f(paper, light ? 1 : 0);
      gl.drawArrays(gl.POINTS, 0, points.length / 10);
    },
  };
}

// ponytail: the software fallback uses fewer points and a lower frame rate.
function cpu(ctx: CanvasRenderingContext2D, points: Float32Array) {
  return {
    dispose() {},
    draw(
      w: number,
      h: number,
      s: number,
      a: number,
      b: number,
      px: number,
      py: number,
      m: number,
      light: boolean,
    ) {
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";
      const ca = Math.cos(a),
        sa = Math.sin(a),
        cb = Math.cos(b),
        sb = Math.sin(b);
      const first = Math.min(m, 1),
        bars = m - first;
      for (let i = 0; i < points.length; i += 10) {
        const x = points[i] * ca - points[i + 2] * sa,
          nz = points[i] * sa + points[i + 2] * ca;
        const y = points[i + 1] * cb - nz * sb,
          z = nz * cb + points[i + 1] * sb;
        const k = Math.min(1, Math.max(0, -y * 0.57 - x * 0.48 + z * 0.46 + 0.45)),
          r = points[i + 5];
        const lens = Math.max(0, 1 - ((x - px) ** 2 + (y - py) ** 2) * 10);
        const radius = points[i + 4] * Math.max(1.1, s / 174) * (1 + 0.23 * z + lens);
        ctx.globalAlpha =
          Math.min(
            1,
            points[i + 3] * (z < 0 ? 0.2 : 1) * (0.55 + 1.25 * k + 0.63 * Math.max(0, 1 - 2 * Math.abs(z))),
          ) *
          (1 - first * 0.75);
        const index = (i / 10) % 6;
        ctx.fillStyle =
          bars > 0.5 && index !== 0 && index !== 4
            ? "#94887e"
            : light
              ? "#1dbacf"
              : bars > 0.5
                ? "#fb4622"
                : k > 0.8 && r > 0.45
                  ? "#ffb388"
                  : k > 0.48
                    ? "#ff4721"
                    : "#c4130a";
        ctx.fillRect(
          w / 2 +
            s *
              ((x + 0.3 * lens * (x - px)) * (1 - first) + points[i + 6] * (first - bars) + points[i + 8] * bars),
          h / 2 +
            s *
              ((y + 0.3 * lens * (y - py)) * (1 - first) + points[i + 7] * (first - bars) + points[i + 9] * bars),
          radius,
          radius,
        );
      }
    },
  };
}

export function Specimen({
  kind,
  paused,
  progress,
  stage,
}: {
  kind: number;
  paused: boolean;
  progress: React.RefObject<number>;
  stage: number;
}) {
  const cn = useChinese(),
    ref = useRef<HTMLCanvasElement>(null),
    hold = useRef(paused),
    refresh = useRef(false);
  const [fallback, setFallback] = useState(false);
  hold.current = paused;
  refresh.current = true;
  useEffect(() => {
    let el = ref.current!;
    el.hidden = false;
    const gl = fallback
      ? null
      : el.getContext("webgl", { alpha: true, antialias: false, premultipliedAlpha: true });
    const small = el.clientWidth < 600;
    let renderer;
    if (gl) {
      try {
        renderer = gpu(gl, surface(kind, small ? 82000 : 166000));
      } catch {
        el.width = 1;
      }
    }
    if (!renderer) {
      const flat = document.createElement("canvas");
      el.parentElement!.appendChild(flat);
      el.hidden = true;
      el = flat;
      renderer = cpu(el.getContext("2d")!, surface(kind, small ? 32000 : 59000));
    }
    const scene = renderer;
    const host = ref.current!.parentElement!,
      art = host.parentElement!;
    let previous = -1,
      raf = 0,
      last = 0,
      angle = 0,
      tilt = 0,
      px = 8,
      py = 8,
      drag = false,
      x = 0,
      y = 0,
      active = true,
      dirty = true;
    const scale = () => Math.min(el.width * 0.337, el.height * 0.37);
    const resize = new ResizeObserver(() => {
      const dp = Math.min(window.devicePixelRatio || 1, 2);
      el.width = Math.round(el.clientWidth * dp);
      el.height = Math.round(el.clientHeight * dp);
      dirty = true;
    });
    resize.observe(el);
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    function draw(time: number) {
      if (!active) return;
      raf = requestAnimationFrame(draw);
      const dt = Math.min(65, time - last);
      const target = progress.current ?? 0;
      const m =
        previous < 0 || reduced.matches || Math.abs(target - previous) < 0.003
          ? target
          : previous + (target - previous) * (1 - Math.exp(-dt / 53));
      if (!dirty && !refresh.current && m === previous && (hold.current || m >= 1 || dt < (gl ? 32 : 58))) return;
      refresh.current = false;
      if (!hold.current && !drag) angle += dt * 0.000055;
      last = time;
      dirty = false;
      if (m !== previous) {
        art.style.setProperty("--labelOpacity", String(Math.max(0, 1 - m * 3)));
        previous = m;
      }
      scene.draw(
        el.width,
        el.height,
        scale(),
        angle,
        tilt,
        px,
        py,
        m,
        document.documentElement.dataset.theme === "light",
      );
    }
    const io = new IntersectionObserver(([entry]) => {
      active = entry.isIntersecting;
      cancelAnimationFrame(raf);
      if (active) {
        dirty = true;
        raf = requestAnimationFrame(draw);
      }
    });
    io.observe(el);
    const theme = new MutationObserver(() => (dirty = true));
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    el.onpointerdown = (e) => {
      el.setPointerCapture(e.pointerId);
      x = e.clientX;
      y = e.clientY;
      drag = true;
    };
    el.onpointermove = (e) => {
      if (drag) {
        angle -= (e.clientX - x) * 0.009;
        tilt -= (e.clientY - y) * 0.009;
        x = e.clientX;
        y = e.clientY;
      }
      const rect = el.getBoundingClientRect(),
        k = (scale() * rect.width) / el.width;
      px = (e.clientX - rect.left - rect.width / 2) / k;
      py = (e.clientY - rect.top - rect.height / 2) / k;
      dirty = true;
    };
    el.onpointerleave =
      el.onpointerup =
      el.onpointercancel =
        () => {
          drag = false;
          px = py = 8;
          dirty = true;
        };
    const key = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        angle += e.key === "ArrowLeft" ? 0.2 : -0.2;
        dirty = true;
      }
    };
    const base = ref.current!;
    const onLost = () => setFallback(true);
    base.addEventListener("webglcontextlost", onLost);
    host.addEventListener("keydown", key);
    return () => {
      cancelAnimationFrame(raf);
      resize.disconnect();
      io.disconnect();
      theme.disconnect();
      base.removeEventListener("webglcontextlost", onLost);
      scene.dispose();
      host.removeEventListener("keydown", key);
      if (el !== base) el.remove();
    };
  }, [kind, fallback]);
  return (
    <div
      className="specimen"
      tabIndex={stage ? -1 : 0}
      role="img"
      aria-label={
        stage === 2
          ? cn
            ? "六种细胞状态的合并 AUROC"
            : "Pooled AUROC for six cell states"
          : stage === 1
            ? cn
              ? "模拟骨髓单细胞图谱"
              : "Simulated marrow atlas"
            : cn
              ? "细胞示意模型。拖动或按左右键旋转。"
              : "Cell illustration. Drag or use left and right keys to rotate."
      }
    >
      <canvas ref={ref} />
    </div>
  );
}
