import { AbsoluteFill, Audio, Composition, Sequence, interpolate, registerRoot, staticFile } from "remotion";
import { Demo } from "./Demo";
import { Intro } from "./Intro";
import g from "./generated.json";
import { CAPTIONS, FPS, TOTAL } from "./timeline";
import { Abs, C, Logo, MONO, SANS, prog, useT } from "./ui";

const VOICE_CREDIT = (g as { voiceCredit?: string }).voiceCredit;

function Captions() {
  const t = useT();
  const c = CAPTIONS.find((x) => t >= x.from && t < x.to);
  if (!c || t >= 170) return null;
  const k = Math.min(prog(t, c.from, 0.35), 1 - prog(t, c.to - 0.25, 0.25));
  const intro = t < 30;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, ...(intro ? { bottom: 56 } : { top: 981 }), display: "flex", justifyContent: "center", opacity: k, transform: `translateY(${(1 - k) * 10}px)` }}>
      <div style={{ padding: intro ? "14px 40px 18px" : "8px 34px 12px", borderRadius: 26, background: "rgba(17,17,17,0.94)", border: `1px solid ${C.border}`, fontFamily: SANS, fontWeight: 600, fontSize: intro ? 64 : 56, lineHeight: 1.14, letterSpacing: "-0.02em", color: C.fg, textAlign: "center", whiteSpace: "pre" }}>{c.text}</div>
    </div>
  );
}

function Outro() {
  const t = useT();
  const at = (s: number) => { const k = prog(t, s, 0.6); return { opacity: k, transform: `translateY(${(1 - k) * 20}px)` }; };
  return (
    <Abs style={{ background: C.bg, opacity: prog(t, 0, 0.5), fontFamily: SANS, color: C.fg, textAlign: "center" }}>
      <div style={{ position: "absolute", top: 190, width: "100%", display: "flex", justifyContent: "center" }}><Logo size={170} k={prog(t, 0.2, 0.7)} /></div>
      <div style={{ position: "absolute", top: 410, width: "100%", fontSize: 96, fontWeight: 700, letterSpacing: "-0.045em", ...at(0.4) }}>Shillboard. <span style={{ color: C.fg2 }}>Know who&apos;s calling.</span></div>
      <div style={{ position: "absolute", top: 590, width: "100%", fontSize: 54, fontWeight: 600, letterSpacing: "-0.02em", ...at(0.6) }}>shillboard-drab.vercel.app</div>
      <div style={{ position: "absolute", top: 672, width: "100%", fontFamily: MONO, fontSize: 32, color: C.fg2, ...at(0.7) }}>github.com/SannyDermawan/Shillboard</div>
      <div style={{ position: "absolute", top: 880, width: "100%", fontSize: 28, lineHeight: 1.6, color: C.fg2, ...at(0.8) }}>
        Data provided by CoinGecko · On-chain data provided by GeckoTerminal{VOICE_CREDIT ? ` · ${VOICE_CREDIT}` : ""}<br />Past performance, not financial advice.
      </div>
    </Abs>
  );
}

function ShillboardDemo() {
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Sequence durationInFrames={Math.round(28.4 * FPS)}><Intro /></Sequence>
      <Sequence from={0} durationInFrames={Math.round(170.6 * FPS)} layout="none"><DemoGate /></Sequence>
      <Sequence from={170 * FPS}><Outro /></Sequence>
      <Captions />
      {g.voice.map((v: string) => {
        const c = CAPTIONS[Number(v.slice(5, 7)) - 1];
        return <Sequence key={v} from={Math.round((c.from + 0.15) * FPS)} layout="none"><Audio src={staticFile(`voice/${v}`)} /></Sequence>;
      })}
      {g.music && <Audio src={staticFile("music.mp3")} volume={(f) => 0.25 * interpolate(f, [0, FPS, (TOTAL - 2) * FPS, TOTAL * FPS], [0, 1, 1, 0], { extrapolateRight: "clamp" })} />}
    </AbsoluteFill>
  );
}
const DemoGate = () => (useT() > 27.4 ? <Demo /> : null);

registerRoot(() => <Composition id="ShillboardDemo" component={ShillboardDemo} width={1920} height={1080} fps={FPS} durationInFrames={TOTAL * FPS} />);
