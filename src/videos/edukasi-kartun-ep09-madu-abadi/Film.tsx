import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Human, Shots, ShotDef, Captions, BigEyes, Mouth, Mood, blinkAt, ramp, pop, clamp01, lerp, eio, mix, VW, VH, INK } from "./kit";
import { WORDS, CHUNKS, CUES } from "./words";

// Ep09 edukasi kartun ricksclips: "Madu yang Tidak Pernah Basi".
// Visual saja (audio premix voice/voice.mp3 di-mux farm). Kamera DIAM per shot,
// benda dunia (sarang, pot, rak, obor, matahari) ter-anchor diam; lebah/bakteri
// yang bergerak melewatinya. Kaki manusia napak + bayangan kontak, tepat dua lengan.
export const FILM_FRAMES = 1823;
const G = 1470;
const hsh = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const mod = (a: number, n: number) => ((a % n) + n) % n;

const Sky: React.FC<{ id: string; top: string; mid: string; bot: string }> = ({ id, top, mid, bot }) => (
  <g>
    <defs>
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor={top} /><stop offset="55%" stopColor={mid} /><stop offset="100%" stopColor={bot} />
      </linearGradient>
      <radialGradient id={id + "v"} cx="50%" cy="42%" r="78%">
        <stop offset="60%" stopColor="#000" stopOpacity="0" /><stop offset="100%" stopColor="#000" stopOpacity="0.34" />
      </radialGradient>
    </defs>
    <rect width={VW} height={VH} fill={`url(#${id})`} />
  </g>
);
const Vig: React.FC<{ id: string }> = ({ id }) => <rect width={VW} height={VH} fill={`url(#${id}v)`} pointerEvents="none" />;
// satu cahaya bermotif: matahari ter-anchor + kerucut + kolam cahaya diam
const Sun: React.FC<{ x?: number; y?: number }> = ({ x = 880, y = 240 }) => (
  <g>
    <polygon points={`${x},${y} ${x - 580},${G} ${x + 220},${G}`} fill="#ffe9a8" opacity={0.14} />
    <ellipse cx={x - 170} cy={G} rx={410} ry={42} fill="#ffe9a8" opacity={0.2} />
    <circle cx={x} cy={y} r={152} fill="#ffd94d" opacity={0.2} />
    <circle cx={x} cy={y} r={92} fill="#ffd94d" stroke={INK} strokeWidth={7} />
    <circle cx={x - 28} cy={y - 30} r={18} fill="#fff3b0" opacity={0.85} />
  </g>
);
const Cloud: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill="#ffffff" opacity={0.92}>
    <ellipse cx={0} cy={0} rx={120} ry={44} /><ellipse cx={-78} cy={14} rx={80} ry={34} /><ellipse cx={82} cy={14} rx={86} ry={36} />
  </g>
);
const Dust: React.FC<{ f: number; n?: number; tone?: string }> = ({ f, n = 26, tone = "#fff3c4" }) => (
  <g fill={tone}>
    {Array.from({ length: n }, (_, i) => {
      const x = mod(hsh(i * 3 + 1) * 1180 + f * (0.6 + (i % 4) * 0.2), 1180) - 50;
      const y = 260 + mod(hsh(i * 7) * 1200 + Math.sin(f / 34 + i) * 26, 1220);
      return <circle key={i} cx={x} cy={y} r={2 + (i % 3) * 1.5} opacity={0.16 + (i % 4) * 0.07} />;
    })}
  </g>
);
const Sparkles: React.FC<{ f: number; cx: number; cy: number; r?: number; n?: number }> = ({ f, cx, cy, r = 300, n = 10 }) => (
  <g fill="#ffe97a" stroke="#e8a33d" strokeWidth={3} strokeLinejoin="round">
    {Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2 + f / 60;
      const x = cx + Math.cos(a) * r * (0.75 + hsh(i) * 0.4), y = cy + Math.sin(a) * r * 0.72;
      const s = (0.55 + 0.45 * Math.sin(f / 7 + i * 2.2)) * 20;
      return <polygon key={i} points={`${x},${y - s} ${x + s * 0.32},${y - s * 0.32} ${x + s},${y} ${x + s * 0.32},${y + s * 0.32} ${x},${y + s} ${x - s * 0.32},${y + s * 0.32} ${x - s},${y} ${x - s * 0.32},${y - s * 0.32}`} opacity={0.9} />;
    })}
  </g>
);
const Badge: React.FC<{ x: number; y: number; text: string; f: number; at?: number; tone?: string; fs?: number }> =
  ({ x, y, text, f, at = 24, tone = "#f7ead0", fs = 66 }) => (
    <g transform={`translate(${x} ${y}) scale(${pop(f, at)})`}>
      <rect x={-Math.max(190, text.length * fs * 0.36)} y={-72} width={Math.max(380, text.length * fs * 0.72)} height={144} rx={28} fill={tone} stroke="#fff" strokeWidth={16} />
      <rect x={-Math.max(190, text.length * fs * 0.36)} y={-72} width={Math.max(380, text.length * fs * 0.72)} height={144} rx={28} fill={tone} stroke={INK} strokeWidth={8} />
      <text x={0} y={fs * 0.36} textAnchor="middle" fontFamily="Arial, Helvetica, sans-serif" fontWeight={900} fontSize={fs} fill="#3a2a18">{text}</text>
    </g>
  );
const CheckPop: React.FC<{ x: number; y: number; f: number; at?: number; bad?: boolean }> = ({ x, y, f, at = 30, bad }) => (
  <g transform={`translate(${x} ${y}) scale(${pop(f, at)})`}>
    <circle r={62} fill={bad ? "#e84d4d" : "#7dd87d"} stroke="#fff" strokeWidth={14} />
    <circle r={62} fill={bad ? "#e84d4d" : "#7dd87d"} stroke={INK} strokeWidth={7} />
    {bad
      ? <path d="M-30,-30 L30,30 M30,-30 L-30,30" stroke="#fff" strokeWidth={22} strokeLinecap="round" />
      : <path d="M-34,2 L-8,30 L40,-30" stroke="#fff" strokeWidth={22} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
  </g>
);

// ---------- LEBAH kartun mata besar ----------
// Origin = tengah badan. Sayap mengipasi (fan mempercepat), badan bob, kaki kecil menjuntai.
const Bee: React.FC<{
  x: number; y: number; s?: number; facing?: 1 | -1; f: number; mood?: Mood;
  blink?: number; look?: [number, number]; fan?: number;
}> = (p) => {
  const s = p.s ?? 1, fc = p.facing ?? 1, f = p.f;
  const bob = Math.sin(f / 9) * 12;
  const flap = Math.sin(f * (p.fan ? 1.9 : 1.15)) * (p.fan ? 34 : 24);
  return (
    <g transform={`translate(${p.x} ${p.y + bob}) scale(${s * fc} ${s})`}>
      {/* sayap belakang */}
      <ellipse cx={-58} cy={-118} rx={96} ry={40} fill="#dff4ff" opacity={0.75} stroke="#fff" strokeWidth={10}
        transform={`rotate(${-32 - flap} -58 -118)`} />
      {/* kaki kecil */}
      <g stroke={INK} strokeWidth={13} strokeLinecap="round" fill="none">
        <path d={`M -52,86 q -14,44 -34,58 M 6,96 q -4,46 -20,64 M 62,84 q 8,42 -4,62`} />
      </g>
      {/* badan belang */}
      <ellipse cx={0} cy={0} rx={168} ry={122} fill="#ffc93d" stroke="#fff" strokeWidth={24} />
      <ellipse cx={0} cy={0} rx={168} ry={122} fill="#ffc93d" stroke={INK} strokeWidth={8} />
      <clipPath id={`beeclip${Math.round(p.x)}${Math.round(p.y)}`}><ellipse cx={0} cy={0} rx={162} ry={116} /></clipPath>
      <g clipPath={`url(#beeclip${Math.round(p.x)}${Math.round(p.y)})`} fill="#2e2118">
        <rect x={-118} y={-130} width={52} height={260} rx={24} transform="rotate(7 -92 0)" />
        <rect x={-34} y={-130} width={54} height={260} rx={24} transform="rotate(5 -7 0)" />
        <rect x={52} y={-130} width={48} height={260} rx={22} transform="rotate(4 76 0)" />
      </g>
      <ellipse cx={-52} cy={-66} rx={84} ry={36} fill="#ffe9a8" opacity={0.65} />
      {/* sengat */}
      <polygon points="-160,-26 -226,4 -158,34" fill="#2e2118" stroke="#fff" strokeWidth={12} strokeLinejoin="round" />
      <polygon points="-160,-26 -226,4 -158,34" fill="#2e2118" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      {/* kepala */}
      <circle cx={158} cy={-34} r={96} fill="#ffd94d" stroke="#fff" strokeWidth={22} />
      <circle cx={158} cy={-34} r={96} fill="#ffd94d" stroke={INK} strokeWidth={8} />
      <path d="M 118,-118 q -16,-52 -52,-66 M 178,-124 q 2,-56 -26,-84" stroke={INK} strokeWidth={11} fill="none" strokeLinecap="round" />
      <circle cx={62} cy={-188} r={17} fill="#2e2118" stroke="#fff" strokeWidth={8} />
      <circle cx={150} cy={-212} r={17} fill="#2e2118" stroke="#fff" strokeWidth={8} />
      <BigEyes x={158} y={-52} gap={40} r={37} look={p.look ?? [6, 2]} blink={p.blink ?? 1} mood={p.mood ?? "happy"} />
      <Mouth x={158} y={26} mood={p.mood ?? "happy"} w={52} />
      <ellipse cx={92} cy={12} rx={20} ry={12} fill="#f2a0a0" opacity={0.6} />
      <ellipse cx={224} cy={12} rx={20} ry={12} fill="#f2a0a0" opacity={0.6} />
      {/* sayap depan mengipasi */}
      <ellipse cx={-6} cy={-140} rx={118} ry={46} fill="#eaf8ff" opacity={0.88} stroke="#fff" strokeWidth={12}
        transform={`rotate(${-24 - flap} -6 -140)`} />
      <ellipse cx={-6} cy={-140} rx={118} ry={46} fill="none" stroke={INK} strokeWidth={5} opacity={0.5}
        transform={`rotate(${-24 - flap} -6 -140)`} />
    </g>
  );
};

// ---------- toples / pot madu ----------
const Jar: React.FC<{
  x: number; y: number; s?: number; level?: number; crystals?: number; sealed?: boolean;
  glow?: number; lid?: boolean; bubbles?: number; f?: number;
}> = (p) => {
  const s = p.s ?? 1, level = p.level ?? 0.82, f = p.f ?? 0;
  const top = -210 + (1 - level) * 330;
  return (
    <g transform={`translate(${p.x} ${p.y}) scale(${s})`}>
      <ellipse cx={0} cy={196} rx={168} ry={24} fill="#000" opacity={0.22} />
      {(p.glow ?? 0) > 0 && <circle cx={0} cy={-30} r={300} fill="#ffd94d" opacity={0.22 * (p.glow ?? 0)} />}
      <path d="M -128,-238 L 128,-238 L 152,-120 Q 168,60 128,150 Q 90,196 0,196 Q -90,196 -128,150 Q -168,60 -152,-120 Z"
        fill="#fff7e0" opacity={0.55} stroke="#fff" strokeWidth={20} strokeLinejoin="round" />
      <clipPath id={`jarclip${Math.round(p.x)}${Math.round(p.y)}`}>
        <path d="M -128,-238 L 128,-238 L 152,-120 Q 168,60 128,150 Q 90,196 0,196 Q -90,196 -128,150 Q -168,60 -152,-120 Z" />
      </clipPath>
      <g clipPath={`url(#jarclip${Math.round(p.x)}${Math.round(p.y)})`}>
        <rect x={-175} y={top} width={350} height={430} fill={mix("#e8960f", "#f7e3b0", (p.crystals ?? 0) * 0.75)} />
        <ellipse cx={0} cy={top} rx={160} ry={26} fill={mix("#ffb84d", "#fff3d0", (p.crystals ?? 0) * 0.8)} />
        <rect x={-175} y={110} width={350} height={100} fill="#c97408" opacity={0.45} />
        {(p.crystals ?? 0) > 0.02 && (
          <g fill="#fff8e6" opacity={p.crystals}>
            {Array.from({ length: 26 }, (_, i) => {
              const cx = -130 + hsh(i * 3) * 260, cy = top + 30 + hsh(i * 7) * 300, r = 12 + hsh(i) * 20;
              return <polygon key={i} points={`${cx},${cy - r} ${cx + r * 0.8},${cy} ${cx},${cy + r} ${cx - r * 0.8},${cy}`} stroke="#e8d9ae" strokeWidth={3} />;
            })}
          </g>
        )}
        {(p.bubbles ?? 0) > 0 && (
          <g fill="#fff3c4" opacity={0.85}>
            {Array.from({ length: 14 }, (_, i) => {
              const cx = -120 + hsh(i * 5) * 240;
              const cy = 170 - mod(hsh(i * 11) * 340 + f * (1.6 + (i % 3) * 0.7), 360);
              return <circle key={i} cx={cx} cy={cy} r={7 + (i % 4) * 4} opacity={p.bubbles} />;
            })}
          </g>
        )}
        <rect x={-128} y={-220} width={42} height={380} rx={20} fill="#ffffff" opacity={0.4} />
      </g>
      <path d="M -128,-238 L 128,-238 L 152,-120 Q 168,60 128,150 Q 90,196 0,196 Q -90,196 -128,150 Q -168,60 -152,-120 Z"
        fill="none" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      {/* label segi enam */}
      <g transform="translate(0 8)">
        <polygon points="0,-86 76,-43 76,43 0,86 -76,43 -76,-43" fill="#fff3d0" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        <ellipse cx={0} cy={2} rx={42} ry={32} fill="#ffc93d" stroke={INK} strokeWidth={6} />
        <path d="M -14,-28 L -14,32 M 14,-28 L 14,32" stroke="#2e2118" strokeWidth={13} />
        <ellipse cx={-4} cy={-46} rx={34} ry={15} fill="#dff4ff" opacity={0.9} transform="rotate(-24 -4 -46)" />
      </g>
      {p.lid !== false && (
        <g>
          <rect x={-142} y={-292} width={284} height={62} rx={18} fill="#c9403d" stroke="#fff" strokeWidth={16} />
          <rect x={-142} y={-292} width={284} height={62} rx={18} fill="#c9403d" stroke={INK} strokeWidth={7} />
          <g stroke="#8f2a28" strokeWidth={8}><path d="M-100,-286 L-100,-238 M-50,-286 L-50,-238 M0,-286 L0,-238 M50,-286 L50,-238 M100,-286 L100,-238" /></g>
        </g>
      )}
      {p.sealed && (
        <g>
          <path d="M -142,-252 Q 0,-206 142,-252 L 142,-196 Q 0,-152 -142,-196 Z" fill="#f2c93d" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          <circle cx={0} cy={-206} r={34} fill="#c9403d" stroke="#fff" strokeWidth={10} />
          <circle cx={0} cy={-206} r={34} fill="#c9403d" stroke={INK} strokeWidth={6} />
          <polygon points="0,-228 8,-212 26,-210 12,-198 17,-180 0,-190 -17,-180 -12,-198 -26,-210 -8,-212" fill="#ffd94d" />
        </g>
      )}
    </g>
  );
};
const Pot: React.FC<{ x: number; y: number; s?: number; glow?: number; natron?: boolean; tone?: string }> = (p) => (
  <g transform={`translate(${p.x} ${p.y}) scale(${p.s ?? 1})`}>
    <ellipse cx={0} cy={192} rx={140} ry={22} fill="#000" opacity={0.28} />
    {(p.glow ?? 0) > 0 && <circle cx={0} cy={-40} r={280} fill="#ffd94d" opacity={0.2 * (p.glow ?? 0)} />}
    <path d="M -62,-238 L 62,-238 L 84,-170 Q 168,-90 150,40 Q 132,168 52,192 L -52,192 Q -132,168 -150,40 Q -168,-90 -84,-170 Z"
      fill={p.tone ?? "#b4662f"} stroke="#fff" strokeWidth={20} strokeLinejoin="round" />
    <path d="M -62,-238 L 62,-238 L 84,-170 Q 168,-90 150,40 Q 132,168 52,192 L -52,192 Q -132,168 -150,40 Q -168,-90 -84,-170 Z"
      fill={p.tone ?? "#b4662f"} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <path d="M -150,-30 Q 0,26 150,-30 L 146,34 Q 0,88 -146,34 Z" fill="#8f4c20" opacity={0.8} />
    <g fill="none" stroke="#f2c93d" strokeWidth={9}>
      <path d="M -138,-66 Q 0,-14 138,-66" /><path d="M -142,66 Q 0,118 142,66" />
    </g>
    <ellipse cx={0} cy={-238} rx={72} ry={20} fill="#5b3418" stroke={INK} strokeWidth={7} />
    {p.natron
      ? <g><path d="M -64,-238 Q 0,-332 64,-238 Q 0,-216 -64,-238 Z" fill="#ffffff" stroke="#fff" strokeWidth={14} strokeLinejoin="round" />
        <path d="M -64,-238 Q 0,-332 64,-238 Q 0,-216 -64,-238 Z" fill="#ffffff" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <g fill="#dfe9f2">{[-36, -8, 24, 44].map((cx, i) => <circle key={i} cx={cx} cy={-252 - (i % 2) * 22} r={9} />)}</g></g>
      : <ellipse cx={0} cy={-240} rx={56} ry={15} fill="#ffb84d" />}
    <ellipse cx={-84} cy={-70} rx={30} ry={86} fill="#ffffff" opacity={0.22} />
  </g>
);
// bakteri ikon kartun: blob berduri, mata besar, menyerah menjauh
const Bacterium: React.FC<{ x: number; y: number; s?: number; f: number; tone?: string; mood?: Mood; flip?: boolean }> = (p) => {
  const wob = Math.sin(p.f / 8 + p.x) * 7;
  return (
    <g transform={`translate(${p.x} ${p.y + wob}) scale(${(p.s ?? 1) * (p.flip ? -1 : 1)} ${p.s ?? 1})`}>
      <g stroke={p.tone ?? "#7dd87d"} strokeWidth={15} strokeLinecap="round">
        {Array.from({ length: 10 }, (_, i) => {
          const a = (i / 10) * Math.PI * 2;
          return <path key={i} d={`M ${Math.cos(a) * 62},${Math.sin(a) * 54} L ${Math.cos(a) * 96},${Math.sin(a) * 86}`} />;
        })}
      </g>
      <ellipse cx={0} cy={0} rx={78} ry={66} fill={p.tone ?? "#7dd87d"} stroke="#fff" strokeWidth={16} />
      <ellipse cx={0} cy={0} rx={78} ry={66} fill={p.tone ?? "#7dd87d"} stroke={INK} strokeWidth={7} />
      <BigEyes x={0} y={-14} gap={27} r={24} look={[4, 4]} blink={blinkAt(p.f, Math.round(p.x) % 17)} mood={p.mood ?? "worried"} />
      <Mouth x={0} y={34} mood={p.mood ?? "worried"} w={36} />
      <path d="M 58,-58 q -13,20 0,28 q 13,-8 0,-28 z" fill="#8fd0ff" stroke={INK} strokeWidth={4} />
    </g>
  );
};
const Shield: React.FC<{ x: number; y: number; f: number; at: number; kind: "dry" | "acid" | "enzyme" }> = ({ x, y, f, at, kind }) => (
  <g transform={`translate(${x} ${y}) scale(${pop(f, at)})`}>
    <path d="M0,-104 L86,-70 L86,8 Q86,84 0,118 Q-86,84 -86,8 L-86,-70 Z" fill="#4d9fd8" stroke="#fff" strokeWidth={16} strokeLinejoin="round" />
    <path d="M0,-104 L86,-70 L86,8 Q86,84 0,118 Q-86,84 -86,8 L-86,-70 Z" fill="#4d9fd8" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <path d="M0,-84 L64,-58 L64,6 Q64,66 0,94 Q-64,66 -64,6 L-64,-58 Z" fill="#8fd0ff" />
    {kind === "dry" && (
      <g>
        <path d="M0,-52 q -34,44 0,62 q 34,-18 0,-62 z" fill="#5db8e8" stroke={INK} strokeWidth={6} strokeLinejoin="round" transform="translate(0 6)" />
        <path d="M-46,-44 L46,52" stroke="#e84d4d" strokeWidth={17} strokeLinecap="round" />
      </g>
    )}
    {kind === "acid" && (
      <g>
        <circle cx={0} cy={4} r={46} fill="#ffe93d" stroke={INK} strokeWidth={6} />
        <g stroke="#e8c33d" strokeWidth={7}><path d="M0,-42 L0,50 M-40,-18 L40,28 M40,-18 L-40,28" /></g>
        <circle cx={0} cy={4} r={11} fill="#fff3b0" />
      </g>
    )}
    {kind === "enzyme" && (
      <g fill="#ffe97a" stroke="#e8a33d" strokeWidth={4} strokeLinejoin="round">
        <polygon points="0,-58 15,-16 58,-14 24,12 36,54 0,28 -36,54 -24,12 -58,-14 -15,-16" />
      </g>
    )}
  </g>
);
const Drop: React.FC<{ x: number; y: number; s?: number; tone?: string; crossed?: boolean }> = ({ x, y, s = 1, tone = "#ffb84d", crossed }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0,-64 q -46,62 0,84 q 46,-22 0,-84 z" fill={tone} stroke="#fff" strokeWidth={14} strokeLinejoin="round" />
    <path d="M0,-64 q -46,62 0,84 q 46,-22 0,-84 z" fill={tone} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <ellipse cx={-14} cy={-6} rx={11} ry={20} fill="#ffffff" opacity={0.65} transform="rotate(-18 -14 -6)" />
    {crossed && <path d="M-52,-52 L52,52 M52,-52 L-52,52" stroke="#e84d4d" strokeWidth={17} strokeLinecap="round" />}
  </g>
);

// ---------- latar: peternakan lebah tepi Nil kuno ----------
const Palm: React.FC<{ x: number; y?: number; s?: number; f: number; flip?: boolean }> = ({ x, y = G, s = 1, f, flip }) => (
  <g transform={`translate(${x} ${y}) scale(${(flip ? -1 : 1) * s} ${s})`}>
    <path d="M0,0 Q 26,-260 8,-470" stroke="#8a5a34" strokeWidth={42} fill="none" strokeLinecap="round" />
    <g stroke="#6e4525" strokeWidth={7}><path d="M-16,-110 L24,-96 M-8,-220 L32,-206 M0,-330 L36,-316" /></g>
    <g stroke="#3f9e4d" strokeWidth={26} fill="none" strokeLinecap="round">
      {[-150, -86, -20, 52, 122].map((dx, i) => (
        <path key={i} d={`M 8,-470 Q ${dx},${-560 - (i % 2) * 36 + Math.sin(f / 28 + i) * 7} ${dx * 1.7},${-470 + Math.abs(dx) * 0.42}`} />
      ))}
    </g>
    <g fill="#e8960f"><circle cx={-24} cy={-438} r={19} /><circle cx={22} cy={-430} r={19} /><circle cx={0} cy={-406} r={19} /></g>
  </g>
);
const Hive: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={8} rx={150} ry={18} fill="#000" opacity={0.2} />
    {[0, 1, 2].map((i) => (
      <g key={i} transform={`translate(0 ${-i * 92})`}>
        <rect x={-138} y={-88} width={276} height={92} rx={42} fill={i % 2 ? "#d9a83e" : "#e8bc4e"} stroke="#fff" strokeWidth={14} />
        <rect x={-138} y={-88} width={276} height={92} rx={42} fill={i % 2 ? "#d9a83e" : "#e8bc4e"} stroke={INK} strokeWidth={6} />
        <g stroke="#b97f3e" strokeWidth={7}><path d="M-128,-58 L128,-58 M-132,-28 L132,-28" /></g>
        <ellipse cx={0} cy={-44} rx={30} ry={17} fill="#5b3418" stroke={INK} strokeWidth={5} />
      </g>
    ))}
  </g>
);
const Apiary: React.FC<{ f: number; id: string }> = ({ f, id }) => (
  <g>
    <Sky id={id} top="#3f8fd2" mid="#8fd0f2" bot="#ffe9b8" />
    <Sun />
    <Cloud x={240} y={220} s={0.9} /><Cloud x={590} y={140} s={0.6} />
    {/* piramida jauh ter-anchor */}
    <g strokeLinejoin="round">
      <polygon points="30,1010 330,640 630,1010" fill="#e3b96e" stroke={INK} strokeWidth={6} />
      <polygon points="330,640 630,1010 330,1010" fill="#c9973a" />
      <polygon points="470,1010 700,730 930,1010" fill="#edc97d" stroke={INK} strokeWidth={6} />
      <polygon points="700,730 930,1010 700,1010" fill="#d9a83e" />
      <g stroke="#b97f3e" strokeWidth={5} opacity={0.6}><path d="M150,880 L510,880 M215,790 L445,790 M575,900 L825,900" /></g>
    </g>
    {/* Sungai Nil: pita air ter-anchor, kilau bergerak di tempat */}
    <rect x={0} y={1006} width={VW} height={128} fill="#3fa8d8" />
    <path d="M0,1006 Q 270,978 540,1006 Q 810,1034 1080,1006 L1080,1134 L0,1134 Z" fill="#5db8e8" />
    <g stroke="#dff4ff" strokeWidth={7} strokeLinecap="round" opacity={0.8}>
      {Array.from({ length: 12 }, (_, i) => {
        const x = mod(hsh(i * 7) * 1080 + f * 0.8, 1120) - 20;
        return <path key={i} d={`M ${x},${1036 + (i % 3) * 34} l 62,0`} />;
      })}
    </g>
    <g fill="#3f9e4d">
      {Array.from({ length: 16 }, (_, i) => (
        <path key={i} d={`M ${i * 72 + 18},1134 q ${Math.sin(f / 22 + i) * 8},-58 ${Math.sin(f / 22 + i) * 14},-92 q 16,40 12,92 Z`} opacity={0.9} />
      ))}
    </g>
    {/* tanah pasir */}
    <rect x={0} y={1130} width={VW} height={VH - 1130} fill="#e8c97d" />
    <path d={`M0,1130 L1080,1130 L1080,1210 Q 540,1160 0,1210 Z`} fill="#f2d894" />
    {Array.from({ length: 34 }, (_, i) => (
      <ellipse key={i} cx={hsh(i * 13) * 1080} cy={G + hsh(i * 7) * 320} rx={16 + hsh(i) * 30} ry={6} fill="#000" opacity={0.09} />
    ))}
    <Palm x={88} f={f} s={0.94} /><Palm x={1004} f={f} s={0.78} flip />
    <Hive x={196} y={G + 96} s={0.82} /><Hive x={918} y={G + 66} s={0.66} />
    <g>
      {Array.from({ length: 22 }, (_, i) => {
        const x = hsh(i * 17) * 1060 + 10, y = 1240 + hsh(i * 5) * 330;
        return (
          <g key={i} transform={`translate(${x} ${y})`}>
            <path d={`M0,0 q ${Math.sin(f / 20 + i) * 6},-34 0,-52`} stroke="#3f9e4d" strokeWidth={6} fill="none" />
            <circle cx={0} cy={-58} r={11} fill={i % 3 ? "#ff8fb2" : "#ffe93d"} stroke={INK} strokeWidth={3} />
          </g>
        );
      })}
    </g>
  </g>
);
// ---------- latar: sarang madu close-up ----------
const Comb: React.FC<{ f: number; id: string }> = ({ f, id }) => (
  <g>
    <Sky id={id} top="#8a4d08" mid="#c97408" bot="#e8960f" />
    <g>
      {Array.from({ length: 9 }, (_, r) =>
        Array.from({ length: 7 }, (_, c) => {
          const cx = c * 172 + (r % 2) * 86 - 40, cy = r * 196 + 40;
          const tone = ["#f2b63d", "#e8960f", "#ffc93d", "#d9820a"][(r * 7 + c) % 4];
          return (
            <polygon key={`${r}-${c}`} points={`${cx},${cy - 104} ${cx + 92},${cy - 52} ${cx + 92},${cy + 52} ${cx},${cy + 104} ${cx - 92},${cy + 52} ${cx - 92},${cy - 52}`}
              fill={tone} stroke="#8a4d08" strokeWidth={9} strokeLinejoin="round" opacity={0.92} />
          );
        }))}
    </g>
    <rect width={VW} height={VH} fill="#5b2c04" opacity={0.16} />
    <polygon points="880,0 1080,0 1080,1920 760,1920" fill="#ffe9a8" opacity={0.1} />
  </g>
);
// ---------- latar: makam batu + obor ----------
const Torch: React.FC<{ x: number; y: number; f: number; flip?: boolean }> = ({ x, y, f, flip }) => {
  const fl = Math.sin(f / 4.5 + x) * 8;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`}>
      <polygon points={`26,-120 ${flip ? 430 : 430},${G - y} -180,${G - y}`} fill="#ffb84d" opacity={0.13} />
      <ellipse cx={110} cy={G - y} rx={300} ry={36} fill="#ffb84d" opacity={0.16} />
      <rect x={-16} y={-40} width={34} height={190} rx={10} fill="#5b4028" stroke={INK} strokeWidth={6} transform="rotate(14 0 50)" />
      <path d="M -34,-34 L 40,-34 L 22,26 L -18,26 Z" fill="#3c4048" stroke="#fff" strokeWidth={12} strokeLinejoin="round" />
      <path d="M -34,-34 L 40,-34 L 22,26 L -18,26 Z" fill="#3c4048" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <circle cx={4} cy={-96} r={104} fill="#ff9a3d" opacity={0.24} />
      <path d={`M 4,${-196 + fl} Q 52,${-120 + fl * 0.5} 34,-58 Q 16,-26 4,-30 Q -16,-26 -30,-62 Q -44,-128 4,${-196 + fl} Z`}
        fill="#ff9a3d" stroke="#fff" strokeWidth={12} strokeLinejoin="round" />
      <path d={`M 4,${-196 + fl} Q 52,${-120 + fl * 0.5} 34,-58 Q 16,-26 4,-30 Q -16,-26 -30,-62 Q -44,-128 4,${-196 + fl} Z`}
        fill="#ff9a3d" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d={`M 4,${-140 + fl} Q 30,-96 20,-56 Q 4,-38 -12,-58 Q -20,-98 4,${-140 + fl} Z`} fill="#ffe93d" />
    </g>
  );
};
const Tomb: React.FC<{ f: number; id: string }> = ({ f, id }) => (
  <g>
    <Sky id={id} top="#2c2118" mid="#4a3826" bot="#6e5233" />
    {/* dinding blok batu ter-anchor */}
    <g>
      {Array.from({ length: 8 }, (_, r) =>
        Array.from({ length: 4 }, (_, c) => (
          <rect key={`${r}-${c}`} x={c * 286 + (r % 2) * -140} y={r * 168} width={278} height={160} rx={10}
            fill={["#8a6a44", "#7d5f3a", "#96754c"][(r + c) % 3]} stroke="#4a3826" strokeWidth={8} />
        )))}
    </g>
    {/* hieroglif sederhana: mata, matahari, burung, gelombang */}
    <g opacity={0.85}>
      <g transform="translate(300 330)"><path d="M-84,0 Q0,-64 84,0 Q0,52 -84,0 Z" fill="#f2e2c4" stroke={INK} strokeWidth={6} /><circle r={26} fill="#2456a8" stroke={INK} strokeWidth={5} /><path d="M-20,34 q-6,44 -30,62 M44,26 q30,30 66,26" stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" /></g>
      <g transform="translate(770 320)"><circle r={48} fill="#f2c93d" stroke={INK} strokeWidth={6} /><circle r={20} fill="#e87a2d" /></g>
      <g transform="translate(540 540)" stroke="#5db8e8" strokeWidth={11} fill="none" strokeLinecap="round">
        <path d="M-110,0 q28,-30 55,0 q28,30 55,0 q28,-30 55,0 q28,30 55,0" />
        <path d="M-110,44 q28,-30 55,0 q28,30 55,0 q28,-30 55,0 q28,30 55,0" />
      </g>
      <g transform="translate(190 620)"><ellipse rx={52} ry={34} fill="#f2e2c4" stroke={INK} strokeWidth={6} /><circle cx={52} cy={-30} r={22} fill="#f2e2c4" stroke={INK} strokeWidth={6} /><polygon points="70,-36 104,-26 70,-14" fill="#e8960f" stroke={INK} strokeWidth={5} strokeLinejoin="round" /><path d="M-16,32 L-16,66 M18,32 L18,66" stroke={INK} strokeWidth={7} strokeLinecap="round" /></g>
      <g transform="translate(900 610)"><path d="M0,-66 L34,20 L92,20 L44,58 L60,120 L0,82 L-60,120 L-44,58 L-92,20 L-34,20 Z" fill="#f2c93d" stroke={INK} strokeWidth={6} strokeLinejoin="round" /></g>
    </g>
    <rect x={0} y={G - 60} width={VW} height={VH - G + 60} fill="#5b4630" />
    <path d={`M0,${G - 60} L1080,${G - 60} L1080,${G + 30} Q 540,${G - 24} 0,${G + 30} Z`} fill="#6e5638" />
    {Array.from({ length: 26 }, (_, i) => (
      <ellipse key={i} cx={hsh(i * 13) * 1080} cy={G + 40 + hsh(i * 7) * 330} rx={20 + hsh(i) * 34} ry={7} fill="#000" opacity={0.16} />
    ))}
    <Torch x={104} y={760} f={f} /><Torch x={976} y={760} f={f} flip />
  </g>
);
// ---------- latar: dapur modern ----------
const Kitchen: React.FC<{ f: number; id: string }> = ({ f, id }) => (
  <g>
    <Sky id={id} top="#bfe6d8" mid="#e8f6ee" bot="#fff3d0" />
    <g stroke="#a8d8c4" strokeWidth={5}>
      {Array.from({ length: 10 }, (_, r) => <path key={r} d={`M0,${r * 150} L1080,${r * 150}`} />)}
      {Array.from({ length: 8 }, (_, c) => <path key={c} d={`M${c * 154},0 L${c * 154},1400`} />)}
    </g>
    {/* jendela + matahari ter-anchor, kerucut cahaya dari jendela */}
    <polygon points="770,300 1020,300 1080,1470 480,1470" fill="#ffe9a8" opacity={0.16} />
    <ellipse cx={760} cy={G} rx={330} ry={40} fill="#ffe9a8" opacity={0.22} />
    <g>
      <rect x={726} y={210} width={308} height={430} rx={22} fill="#8fd0f2" stroke="#fff" strokeWidth={18} />
      <rect x={726} y={210} width={308} height={430} rx={22} fill="#8fd0f2" stroke={INK} strokeWidth={8} />
      <circle cx={940} cy={320} r={56} fill="#ffd94d" stroke={INK} strokeWidth={6} />
      <Cloud x={822} y={400} s={0.52} />
      <path d="M726,425 L1034,425 M880,210 L880,640" stroke="#fff" strokeWidth={16} />
      <path d="M726,425 L1034,425 M880,210 L880,640" stroke={INK} strokeWidth={5} />
      <rect x={706} y={636} width={348} height={30} rx={10} fill="#8a5a34" stroke={INK} strokeWidth={6} />
      <g transform="translate(786 636)"><path d="M-34,0 L34,0 L24,-58 L-24,-58 Z" fill="#c9403d" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <g stroke="#3f9e4d" strokeWidth={13} strokeLinecap="round"><path d="M0,-56 q-30,-44 -52,-40 M0,-56 q0,-52 16,-68 M0,-56 q32,-36 52,-30" fill="none" /></g></g>
    </g>
    {/* rak dapur ter-anchor + toples-toples diam */}
    <g>
      <rect x={56} y={520} width={520} height={30} rx={10} fill="#8a5a34" stroke="#fff" strokeWidth={12} />
      <rect x={56} y={520} width={520} height={30} rx={10} fill="#8a5a34" stroke={INK} strokeWidth={6} />
      <path d="M110,550 L110,610 L170,550 M470,550 L470,610 L530,550" stroke="#6e4525" strokeWidth={16} fill="none" strokeLinecap="round" />
      {[130, 262, 394].map((x, i) => (
        <g key={x} transform={`translate(${x} 520)`}>
          <path d="M-46,-150 L46,-150 L56,-40 Q58,0 34,0 L-34,0 Q-58,0 -56,-40 Z" fill={["#f7e3b0", "#ffd9c4", "#d8f0e0"][i]} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          <rect x={-50} y={-182} width={100} height={36} rx={10} fill={["#c9403d", "#4d9fd8", "#3f9e4d"][i]} stroke={INK} strokeWidth={6} />
          <ellipse cx={0} cy={-72} rx={30} ry={38} fill="#ffffff" opacity={0.5} />
        </g>
      ))}
      <rect x={56} y={856} width={420} height={28} rx={10} fill="#8a5a34" stroke={INK} strokeWidth={6} />
      {[140, 280, 400].map((x, i) => (
        <g key={x} transform={`translate(${x} 856)`}>
          <ellipse cx={0} cy={-16} rx={56} ry={18} fill={["#ff8fb2", "#8fd0ff", "#ffe93d"][i]} stroke={INK} strokeWidth={6} />
          <path d="M-56,-16 Q0,26 56,-16" fill={["#ff8fb2", "#8fd0ff", "#ffe93d"][i]} stroke={INK} strokeWidth={6} />
        </g>
      ))}
    </g>
    {/* meja dapur + lantai */}
    <rect x={0} y={G - 110} width={VW} height={VH - G + 110} fill="#d9b98a" />
    <g stroke="#c4a26e" strokeWidth={6}>{[0, 1, 2, 3].map((i) => <path key={i} d={`M0,${G + 40 + i * 110} L1080,${G + 40 + i * 110}`} />)}</g>
    <rect x={0} y={G - 150} width={VW} height={52} rx={12} fill="#8a5a34" stroke="#fff" strokeWidth={12} />
    <rect x={0} y={G - 150} width={VW} height={52} rx={12} fill="#8a5a34" stroke={INK} strokeWidth={7} />
    <rect x={0} y={G - 98} width={VW} height={150} fill="#4d7fa8" />
    <g fill="#3d6a8f" stroke={INK} strokeWidth={6}>
      <rect x={60} y={G - 70} width={280} height={104} rx={12} /><rect x={400} y={G - 70} width={280} height={104} rx={12} /><rect x={740} y={G - 70} width={280} height={104} rx={12} />
    </g>
    <g fill="#f2c93d"><circle cx={200} cy={G - 18} r={13} /><circle cx={540} cy={G - 18} r={13} /><circle cx={880} cy={G - 18} r={13} /></g>
  </g>
);

const EGYPT = { shirt: "#f7ead0", pants: "#e8d9ae", hat: "nemes" as const, skin: "#c98a5a" };
const ARCH = { shirt: "#c9a86a", pants: "#6e5a38", hat: "straw" as const };
const MODERN = { shirt: "#2da8a0", pants: "#3a4a7d", hat: "hair" as const };
const bounds = CUES.map((c) => Math.max(0, c - 6));
const S = (render: ShotDef["render"]) => render;
// bakteri mendekat lalu menyerah menjauh dari toples di tengah
const retreat = (f: number, from: number, near: number, far: number) => {
  const approach = eio(ramp(f, 6, 52));
  const back = eio(ramp(f, 62, 118));
  return lerp(lerp(from, near, approach), far, back);
};

const allShots: ShotDef["render"][] = [
  // 1 hook: toples madu raksasa + lebah + peternak Mesir, piramida & Nil
  S((f) => (
    <g>
      <Apiary f={f} id="s1" />
      <Human x={316} y={G + 86} s={0.98} {...EGYPT} mood="happy" blink={blinkAt(f, 1)} look={[10, -4]} armR={118} elbowR={-24} armL={-28} />
      <g transform={`translate(672 ${G + 92})`}>
        <rect x={-190} y={-46} width={380} height={46} rx={12} fill="#8a5a34" stroke={INK} strokeWidth={7} />
        <path d="M-150,0 L-130,86 M150,0 L130,86" stroke="#6e4525" strokeWidth={24} strokeLinecap="round" />
      </g>
      <Jar x={672} y={G - 236} s={1.28} glow={0.8} />
      <Bee x={872} y={560} s={0.92} facing={-1} f={f} mood="smug" blink={blinkAt(f, 5)} look={[-6, 4]} />
      <Sparkles f={f} cx={672} cy={G - 300} r={330} n={9} />
      <Badge x={470} y={300} text="Madu — ribuan tahun" f={f} at={20} fs={54} />
      <Dust f={f} /><Vig id="s1" />
    </g>
  )),
  // 2 bukan sulap, kimia lebah
  S((f) => (
    <g>
      <Comb f={f} id="s2" />
      <Bee x={452} y={800} s={1.62} f={f} mood="smug" blink={blinkAt(f, 7)} look={[8, 0]} />
      <Jar x={852} y={1080} s={1.02} glow={0.6} />
      <Sparkles f={f} cx={452} cy={760} r={380} n={11} />
      <Badge x={540} y={300} text="KIMIA LEBAH" f={f} at={30} fs={68} />
      <Dust f={f} /><Vig id="s2" />
    </g>
  )),
  // 3 lebah mengipasi nektar, air menguap naik
  S((f) => (
    <g>
      <Comb f={f} id="s3" />
      <ellipse cx={540} cy={1260} rx={470} ry={150} fill="#ffb84d" stroke="#fff" strokeWidth={18} />
      <ellipse cx={540} cy={1260} rx={470} ry={150} fill="#ffb84d" stroke={INK} strokeWidth={8} />
      <ellipse cx={420} cy={1218} rx={240} ry={58} fill="#ffd94d" opacity={0.85} />
      <g stroke="#fff3c4" strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.75}>
        {[0, 1, 2, 3].map((i) => {
          const x = 300 + i * 160, ph = mod(f * 2.2 + i * 40, 150);
          return <path key={i} d={`M ${x},${1180 - ph} q 26,-36 0,-72`} opacity={1 - ph / 170} />;
        })}
      </g>
      {Array.from({ length: 9 }, (_, i) => {
        const ph = mod(f * 1.7 + i * 34, 300);
        return <circle key={i} cx={260 + hsh(i * 7) * 560 + Math.sin(f / 10 + i) * 16} cy={1160 - ph} r={9 + (i % 3) * 5}
          fill="#bfe6f7" stroke="#fff" strokeWidth={4} opacity={0.95 - ph / 340} />;
      })}
      <Bee x={540} y={760} s={1.5} f={f} mood="determined" blink={blinkAt(f, 9)} look={[0, 10]} fan={1} />
      <g stroke="#ffffff" strokeWidth={11} fill="none" strokeLinecap="round" opacity={0.8}>
        {[0, 1, 2].map((i) => (
          <path key={i} d={`M ${330 + i * 60},${950 + i * 44} q 120,${26 + Math.sin(f / 5 + i) * 12} 240,6`} />
        ))}
      </g>
      <Badge x={540} y={280} text="DIKIPASI SAYAP" f={f} at={34} fs={60} />
      <Dust f={f} /><Vig id="s3" />
    </g>
  )),
  // 4 cairan super kental: tetes madu lambat dari dipper
  S((f) => {
    const ph = mod(f, 96) / 96;
    const dropY = lerp(760, 1010, ph * ph);
    return (
      <g>
        <Comb f={f} id="s4" />
        <Jar x={540} y={1250} s={1.24} level={0.72} lid={false} glow={0.5} />
        <g transform="translate(540 470)">
          <rect x={-17} y={-330} width={34} height={330} rx={14} fill="#8a5a34" stroke={INK} strokeWidth={6} />
          {[0, 1, 2, 3].map((i) => (
            <ellipse key={i} cx={0} cy={i * 52} rx={104 - Math.abs(i - 1.5) * 22} ry={30} fill="#c98a3d" stroke={INK} strokeWidth={6} />
          ))}
          <path d="M-96,10 Q0,190 96,10 Q60,150 0,158 Q-60,150 -96,10 Z" fill="#ffb84d" opacity={0.92} />
        </g>
        <path d={`M 540,640 Q ${540 + Math.sin(f / 12) * 8},${(640 + dropY) / 2} 540,${dropY - 40}`}
          stroke="#ffb84d" strokeWidth={17 - ph * 8} fill="none" strokeLinecap="round" />
        <Drop x={540} y={dropY} s={0.9 + ph * 0.25} />
        <Bee x={872} y={560} s={0.8} facing={-1} f={f} mood="happy" blink={blinkAt(f, 11)} look={[-8, 8]} />
        <Badge x={400} y={280} text="SUPER KENTAL" f={f} at={30} fs={64} />
        <Dust f={f} /><Vig id="s4" />
      </g>
    );
  }),
  // 5 bakteri kehausan, menyerah menjauh
  S((f) => (
    <g>
      <Comb f={f} id="s5" />
      <Jar x={540} y={1060} s={1.34} glow={0.7} />
      <Bacterium x={retreat(f, 96, 268, 84)} y={760} s={1.05} f={f} tone="#7dd87d" mood={f > 62 ? "sad" : "worried"} />
      <Bacterium x={retreat(f, 984, 812, 996)} y={700} s={0.92} f={f + 30} tone="#b48fe8" flip mood={f > 62 ? "sad" : "worried"} />
      <Bacterium x={retreat(f, 150, 300, 120)} y={1180} s={0.8} f={f + 60} tone="#6fc7c0" mood={f > 62 ? "sad" : "surprised"} />
      <Drop x={540} y={380} s={1.05} tone="#5db8e8" crossed={f > 40} />
      <Badge x={540} y={1500} text="KEHAUSAN!" f={f} at={70} fs={66} tone="#ffd9c4" />
      <Dust f={f} /><Vig id="s5" />
    </g>
  )),
  // 6 madu asam menghambat mikroba
  S((f) => (
    <g>
      <Comb f={f} id="s6" />
      <Jar x={500} y={1080} s={1.3} glow={0.6} bubbles={0.9} f={f} />
      <g transform={`translate(856 620) scale(${pop(f, 26)})`}>
        <circle r={128} fill="#ffe93d" stroke="#fff" strokeWidth={18} />
        <circle r={128} fill="#ffe93d" stroke={INK} strokeWidth={8} />
        <g stroke="#e8c33d" strokeWidth={11}><path d="M0,-112 L0,112 M-97,-56 L97,56 M97,-56 L-97,56" /></g>
        <circle r={26} fill="#fff3b0" stroke="#e8c33d" strokeWidth={7} />
      </g>
      <Bacterium x={retreat(f, 240, 300, 110)} y={1300} s={0.9} f={f} tone="#7dd87d" mood="sad" />
      <Bacterium x={retreat(f, 900, 830, 990)} y={1240} s={0.82} f={f + 40} tone="#b48fe8" flip mood="sad" />
      <Badge x={430} y={300} text="ASAM + ENZIM" f={f} at={22} fs={60} tone="#fff3b0" />
      <Dust f={f} /><Vig id="s6" />
    </g>
  )),
  // 7 lebah menambahkan enzim
  S((f) => {
    const ph = mod(f, 72) / 72;
    const dropY = lerp(700, 900, ph * ph);
    return (
      <g>
        <Comb f={f} id="s7" />
        <Jar x={540} y={1220} s={1.22} level={0.78} lid={false} glow={0.8} />
        <Bee x={500} y={560} s={1.34} f={f} mood="happy" blink={blinkAt(f, 13)} look={[4, 10]} />
        <Drop x={600} y={dropY} s={0.85} tone="#a8e86e" />
        <Sparkles f={f} cx={600} cy={920} r={180} n={8} />
        <Badge x={540} y={250} text="ENZIM KHUSUS" f={f} at={26} fs={62} tone="#d8f0c8" />
        <Dust f={f} /><Vig id="s7" />
      </g>
    );
  }),
  // 8 hidrogen peroksida pembunuh kuman: bakteri kabur
  S((f) => {
    const flee = eio(ramp(f, 44, 116));
    return (
      <g>
        <Comb f={f} id="s8" />
        <Jar x={540} y={1080} s={1.32} glow={0.9} bubbles={1} f={f} />
        <Sparkles f={f} cx={540} cy={1000} r={360} n={12} />
        <Bacterium x={lerp(300, 66, flee)} y={700 - flee * 130} s={0.95} f={f} tone="#7dd87d" mood="surprised" />
        <Bacterium x={lerp(790, 1020, flee)} y={660 - flee * 110} s={0.88} f={f + 26} tone="#b48fe8" flip mood="surprised" />
        <Bacterium x={lerp(330, 92, flee)} y={1320 + flee * 60} s={0.78} f={f + 52} tone="#6fc7c0" mood="surprised" />
        <Badge x={540} y={300} text="PEMBUNUH KUMAN" f={f} at={36} fs={58} tone="#d8f0c8" />
        <Dust f={f} /><Vig id="s8" />
      </g>
    );
  }),
  // 9 tiga pertahanan
  S((f) => (
    <g>
      <Comb f={f} id="s9" />
      <Shield x={240} y={430} f={f} at={16} kind="dry" />
      <Shield x={540} y={380} f={f} at={40} kind="acid" />
      <Shield x={840} y={430} f={f} at={64} kind="enzyme" />
      <Jar x={540} y={1170} s={1.3} glow={0.9} />
      <Bee x={206} y={1010} s={0.94} f={f} mood="smug" blink={blinkAt(f, 15)} look={[8, 0]} />
      <CheckPop x={884} y={1030} f={f} at={88} />
      <Badge x={540} y={1560} text="3 PERTAHANAN" f={f} at={80} fs={62} />
      <Dust f={f} /><Vig id="s9" />
    </g>
  )),
  // 10 pot madu makam Mesir (laporan Smithsonian)
  S((f) => (
    <g>
      <Tomb f={f} id="s10" />
      <Pot x={196} y={G + 66} s={0.82} tone="#9d5f3a" />
      <Pot x={540} y={G + 96} s={1.22} glow={0.9} />
      <Pot x={788} y={G + 56} s={0.72} tone="#8f6a3a" />
      <Sparkles f={f} cx={540} cy={G - 260} r={300} n={9} />
      <Human x={922} y={G + 96} s={0.72} {...ARCH} mood="surprised" blink={blinkAt(f, 17)} look={[-10, -4]} armL={-104} elbowL={-30} sweat={0.7} />
      <Badge x={540} y={270} text="MAKAM MESIR KUNO" f={f} at={40} fs={56} />
      <Dust f={f} tone="#ffd9a8" /><Vig id="s10" />
    </g>
  )),
  // 11 jujur: makam mana persisnya?
  S((f) => (
    <g>
      <Tomb f={f} id="s11" />
      <Pot x={330} y={G + 90} s={1.12} glow={0.5} />
      <g transform={`translate(330 ${G - 560}) scale(${pop(f, 34)})`}>
        <circle r={76} fill="#ffd94d" stroke="#fff" strokeWidth={16} />
        <circle r={76} fill="#ffd94d" stroke={INK} strokeWidth={8} />
        <text x={0} y={40} textAnchor="middle" fontFamily="Arial, Helvetica, sans-serif" fontWeight={900} fontSize={104} fill="#3a2a18">?</text>
      </g>
      <Human x={760} y={G + 96} s={1.0} {...ARCH} mood="worried" blink={blinkAt(f, 19)} look={[-8, -6]}
        armL={-128} elbowL={-64} armR={128} elbowR={-64} sweat={0.8} />
      <Badge x={540} y={270} text="MAKAM MANA?" f={f} at={30} fs={66} tone="#ffd9c4" />
      <Dust f={f} tone="#ffd9a8" /><Vig id="s11" />
    </g>
  )),
  // 12 temuan 1905 ternyata natron
  S((f) => (
    <g>
      <Tomb f={f} id="s12" />
      <Pot x={500} y={G + 96} s={1.24} natron />
      <Drop x={862} y={1024} s={1.05} crossed={f > 78} />
      <Human x={206} y={G + 96} s={0.88} {...ARCH} mood={f > 78 ? "surprised" : "neutral"} blink={blinkAt(f, 21)} look={[10, -8]} armR={104} elbowR={-40} />
      <Badge x={540} y={270} text="1905: NATRON" f={f} at={84} fs={66} tone="#e8f2f8" />
      <Dust f={f} tone="#ffd9a8" /><Vig id="s12" />
    </g>
  )),
  // 13 kisah makam dibaca hati-hati: kaca pembesar
  S((f) => {
    const scan = Math.sin(f / 26) * 46;
    return (
      <g>
        <Tomb f={f} id="s13" />
        <Pot x={470} y={G + 96} s={1.18} glow={0.4} />
        <g transform={`translate(${470 + scan} ${G - 300}) rotate(-14)`}>
          <circle r={196} fill="#bfe6f7" opacity={0.32} stroke="#fff" strokeWidth={26} />
          <circle r={196} fill="none" stroke={INK} strokeWidth={12} />
          <path d="M 128,148 L 268,300" stroke="#8a5a34" strokeWidth={52} strokeLinecap="round" />
          <path d="M 128,148 L 268,300" stroke={INK} strokeWidth={6} strokeLinecap="round" opacity={0.4} />
          <ellipse cx={-70} cy={-84} rx={66} ry={30} fill="#ffffff" opacity={0.55} transform="rotate(-32 -70 -84)" />
        </g>
        <Human x={880} y={G + 96} s={0.92} {...ARCH} mood="determined" blink={blinkAt(f, 23)} look={[-10, -4]} armL={-70} elbowL={-96} armR={30} />
        <Badge x={430} y={270} text="BACA HATI-HATI" f={f} at={26} fs={60} tone="#ffd9c4" />
        <Dust f={f} tone="#ffd9a8" /><Vig id="s13" />
      </g>
    );
  }),
  // 14 kimia tidak bohong: madu tersegel awet
  S((f) => (
    <g>
      <Kitchen f={f} id="s14" />
      <Jar x={540} y={G - 430} s={1.42} sealed glow={0.9} />
      <Sparkles f={f} cx={540} cy={G - 470} r={380} n={11} />
      <Bee x={196} y={760} s={0.82} f={f} mood="smug" blink={blinkAt(f, 25)} look={[8, 2]} />
      <CheckPop x={892} y={820} f={f} at={52} />
      <Badge x={470} y={270} text="TERSEGEL = AWET" f={f} at={40} fs={58} tone="#d8f0c8" />
      <Dust f={f} /><Vig id="s14" />
    </g>
  )),
  // 15 mengkristal bukan basi
  S((f) => (
    <g>
      <Kitchen f={f} id="s15" />
      <Jar x={430} y={G - 410} s={1.36} crystals={0.95} glow={0.35} />
      <Human x={828} y={G + 96} s={0.98} facing={-1} {...MODERN} mood="smug" blink={blinkAt(f, 27)} look={[-10, 4]}
        armL={-80 + Math.sin(f / 6) * 13} elbowL={-58} armR={36} />
      <g transform={`translate(700 ${G + 96})`}>
        <path d="M-72,-190 L72,-190 L56,0 L-56,0 Z" fill="#8a8a96" stroke="#fff" strokeWidth={14} strokeLinejoin="round" />
        <path d="M-72,-190 L72,-190 L56,0 L-56,0 Z" fill="#8a8a96" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        <rect x={-86} y={-224} width={172} height={38} rx={12} fill="#6e6e7a" stroke={INK} strokeWidth={7} transform="rotate(-9 0 -205)" />
        <g stroke="#5b5b66" strokeWidth={9}><path d="M-34,-168 L-28,-24 M0,-168 L0,-24 M34,-168 L28,-24" /></g>
      </g>
      <Badge x={500} y={250} text="DIKIRA BASI..." f={f} at={30} fs={64} tone="#ffd9c4" />
      <Dust f={f} /><Vig id="s15" />
    </g>
  )),
  // 16 rendam air hangat, cair lagi
  S((f) => {
    const melt = ramp(f, 20, 104);
    return (
      <g>
        <Kitchen f={f} id="s16" />
        <Jar x={470} y={G - 430} s={1.3} crystals={0.95 * (1 - melt)} glow={0.3 + melt * 0.6} />
        <g transform={`translate(470 ${G - 150})`}>
          <ellipse cx={0} cy={16} rx={330} ry={34} fill="#000" opacity={0.2} />
          <path d="M-320,-120 L320,-120 Q300,30 150,44 L-150,44 Q-300,30 -320,-120 Z" fill="#4d9fd8" stroke="#fff" strokeWidth={18} strokeLinejoin="round" />
          <path d="M-320,-120 L320,-120 Q300,30 150,44 L-150,44 Q-300,30 -320,-120 Z" fill="#4d9fd8" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
          <ellipse cx={0} cy={-120} rx={320} ry={44} fill="#8fd0ff" stroke={INK} strokeWidth={7} />
          <g stroke="#dff4ff" strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.85}>
            {[0, 1, 2].map((i) => (
              <path key={i} d={`M ${-190 + i * 180},-128 q 44,-16 88,0`} />
            ))}
          </g>
        </g>
        <g stroke="#ffffff" strokeWidth={13} fill="none" strokeLinecap="round" opacity={0.85}>
          {[0, 1, 2].map((i) => {
            const x = 300 + i * 170, ph = mod(f * 1.9 + i * 36, 130);
            return <path key={i} d={`M ${x},${G - 700 - ph} q 30,-40 0,-80`} opacity={0.9 - ph / 150} />;
          })}
        </g>
        <Human x={886} y={G + 96} s={0.94} facing={-1} {...MODERN} mood="happy" blink={blinkAt(f, 29)} look={[-10, -4]} armL={-118} elbowL={-28} armR={34} />
        <Badge x={500} y={250} text="AIR HANGAT" f={f} at={24} fs={66} tone="#ffe9c4" />
        <Dust f={f} /><Vig id="s16" />
      </g>
    );
  }),
  // 17 penutup: makanan tertua paling awet
  S((f) => (
    <g>
      <Kitchen f={f} id="s17" />
      <Jar x={470} y={G - 430} s={1.44} sealed glow={1} />
      <Sparkles f={f} cx={470} cy={G - 480} r={400} n={12} />
      <Bee x={848} y={640} s={0.96} facing={-1} f={f} mood="happy" blink={blinkAt(f, 31)} look={[-6, 4]} />
      <Human x={206} y={G + 96} s={0.92} {...MODERN} mood="happy" blink={blinkAt(f, 33)} look={[10, -6]} armR={122} elbowR={-26} armL={-38} />
      <Badge x={540} y={250} text="BERANI COBA?" f={f} at={40} fs={68} tone="#fff3b0" />
      <Dust f={f} /><Vig id="s17" />
    </g>
  )),
];

// A/B pendek 13 baris: pilih shot [hook, kipas, bakteri, asam+enzim, 3 pertahanan,
// makam, makam mana, natron, hati-hati, tersegel, dikira basi, air hangat, debat]
const PICK = [0, 2, 4, 5, 8, 9, 10, 11, 12, 13, 14, 15, 16];
const shots: ShotDef[] = PICK.map((src, i) => ({
  from: i === 0 ? 0 : bounds[i],
  to: i === PICK.length - 1 ? FILM_FRAMES : bounds[i + 1],
  render: allShots[src],
}));

export const Film: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: "#8fd0f2" }}>
      <Shots f={f} shots={shots} />
      <Captions f={f} words={WORDS} chunks={CHUNKS} />
    </AbsoluteFill>
  );
};
