import { Freeze, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import g from "./generated.json";
import { FPS, SCENES } from "./timeline";
import { Abs, C, MONO, SANS, mix, prog, useT } from "./ui";

type Box = { x: number; y: number; width: number; height: number };
type Mark = { name: string | null; t: number; box: Box | null };
const clips = g.clips as unknown as Record<string, { url: string; dur: number; marks: Mark[] }>;

const FW = 1536, FH = 864, BAR = 40, TOP = 62, LEFT = (1920 - FW) / 2;
const FADE = 0.5; // cross-fade between scenes, centred on the cut
const MAX_ZOOM = 1.35;
const PAD = 10;

/** Where the camera looks for a mark: zoomed on its box, or the whole page. */
function view(b: Box | null) {
  if (!b) return { s: 1, x: 960, y: 540 };
  // A tall, narrow list is read from its top: zoom by width and let the rest run off the bottom.
  if (b.height > 880 && b.width < 800) return { s: MAX_ZOOM, x: Math.min(1920 - 960 / MAX_ZOOM, b.x + b.width / 2), y: Math.min(1080 - 540 / MAX_ZOOM, Math.max(540 / MAX_ZOOM, b.y - 30 + 540 / MAX_ZOOM)) };
  const s = Math.max(1, Math.min(MAX_ZOOM, (1920 * 0.94) / b.width, (1080 * 0.94) / b.height));
  const hw = 960 / s, hh = 540 / s;
  return { s, x: Math.min(1920 - hw, Math.max(hw, b.x + b.width / 2)), y: Math.min(1080 - hh, Math.max(hh, b.y + b.height / 2)) };
}

function Clip({ id }: { id: string }) {
  const t = useT();
  const { marks } = clips[id];
  // The latest mark is the target; the one before it is where the camera comes from.
  let i = -1;
  while (i + 1 < marks.length && marks[i + 1].t <= t) i++;
  const cur = i >= 0 ? marks[i].box : null, prev = i > 0 ? marks[i - 1].box : null;
  const k = i >= 0 ? prog(t, marks[i].t, 0.7) : 1;
  const a = view(prev), b = view(cur);
  const s = mix(a.s, b.s, k), x = mix(a.x, b.x, k), y = mix(a.y, b.y, k);
  const box = cur && prev ? { x: mix(prev.x, cur.x, k), y: mix(prev.y, cur.y, k), width: mix(prev.width, cur.width, k), height: mix(prev.height, cur.height, k) } : cur ?? prev;
  const on = cur ? (prev ? 1 : k) : prev ? 1 - prog(t, marks[i].t, 0.35) : 0;
  return (
    <div style={{ position: "absolute", width: 1920, height: 1080, transformOrigin: "0 0", transform: `scale(${FW / 1920}) translate(960px,540px) scale(${s}) translate(${-x}px,${-y}px)` }}>
      <OffthreadVideo src={staticFile(`recordings/${id}.mp4`)} muted style={{ width: 1920, height: 1080, display: "block" }} />
      {box && on > 0 && (
        <div style={{ position: "absolute", left: box.x - PAD, top: box.y - PAD, width: box.width + PAD * 2, height: box.height + PAD * 2, borderRadius: 24, opacity: on, boxShadow: "0 0 0 3000px rgba(0,0,0,0.55)", outline: `${1.5 / (s * (FW / 1920))}px solid rgba(242,242,242,0.8)` }} />
      )}
    </div>
  );
}

/** One browser window that stays put while the pages inside it cross-fade. Starts at 0:27, ends with the outro. */
export function Demo() {
  const t = useT();
  const f = useCurrentFrame();
  const enter = prog(t, 27.5, 1.5);
  const leave = prog(t, 169.8, 0.6);
  const idx = Math.max(0, SCENES.findIndex((s) => t < s.end) === -1 ? SCENES.length - 1 : SCENES.findIndex((s) => t < s.end));
  const scene = SCENES[idx];
  const chapters = [...new Set(SCENES.map((s) => s.label as string))];
  const url = clips[scene.id].url.split("?")[0];
  const shown = url.length > 60 ? `${url.slice(0, 48)}…` : url;
  return (
    <Abs style={{ opacity: enter * (1 - leave), transform: `translateY(${(1 - enter) * 260}px) scale(${mix(0.72, 1, enter) - leave * 0.04})` }}>
      <div style={{ position: "absolute", left: LEFT, top: 12, height: 42, padding: "0 18px", borderRadius: 21, background: C.s1, border: `1px solid ${C.border}`, display: "flex", alignItems: "center", fontFamily: MONO, fontSize: 28, letterSpacing: "0.01em", color: C.fg2, opacity: prog(t, 30, 0.5) }}>
        <span style={{ color: C.fg }}>{String(chapters.indexOf(scene.label) + 1).padStart(2, "0")}</span>&nbsp;· {scene.label}
      </div>
      <div style={{ position: "absolute", left: LEFT - 1, top: TOP - 1, width: FW, height: FH + BAR, borderRadius: 14, border: `1px solid ${C.border}`, overflow: "hidden", background: C.bg }}>
        <div style={{ height: BAR, background: C.s1, borderBottom: `1px solid ${C.border}`, boxSizing: "border-box", display: "flex", alignItems: "center", paddingLeft: 18, gap: 9 }}>
          {[0, 1, 2].map((i) => <span key={i} style={{ width: 12, height: 12, borderRadius: 6, background: "#333" }} />)}
          <span style={{ marginLeft: 18, fontFamily: SANS, fontSize: 21, color: C.fg2 }}>shillboard-drab.vercel.app<span style={{ color: C.fg3 }}>{shown === "/" ? "" : shown}</span></span>
        </div>
        <div style={{ position: "absolute", left: 0, top: BAR, width: FW, height: FH, overflow: "hidden" }}>
          {SCENES.map((s, i) => {
            const from = i === 0 ? s.start : s.start - FADE / 2;
            const o = i === 0 ? 1 : prog(t, from, FADE, (x) => x * x * (3 - 2 * x));
            return (
              <Sequence key={s.id} from={Math.round(from * FPS)} durationInFrames={Math.round((s.end - from + FADE / 2) * FPS)} layout="none">
                <Abs style={{ opacity: o, background: C.bg }}><Clip id={s.id} /></Abs>
              </Sequence>
            );
          })}
          {f < 30 * FPS && <Freeze frame={0}><Clip id="landing" /></Freeze>}
        </div>
      </div>
    </Abs>
  );
}
