import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";
import { Figure, Shots, ShotDef, Captions, Soundtrack, blinkAt, ramp, eout, pop, keys, clamp01, VW, VH, INK } from "./kit";
import { WORDS, CHUNKS, VOICE_END } from "./words";

// "Siul Malam" — stick-figure-shorts test, 9:16. Key word frames (30fps):
// L1 hook 12 · L2 pamali 132 · L3 jalan sepi 249 · L4 bersiul santai 364 · L5 siulan kembali 473
// L6 berhenti 570 · L7 gema 667 · L8 bersiul lagi 738 · L9 lebih dekat 835 · L10 terlambat 935
// L11 menirumu 1018 · L12 menoleh 1103 · L13 membeku 1196 · L14 jantung 1288 · L15 terakhir 1392
// L16 belakang telinga 1478 · L17 pertanyaan 1554 · voice end 1682
export const FILM_FRAMES = 1760;
const GROUND = 1490;
const COAT = "#e8a812";

// ---------- set: layered midnight street, one motivated light (streetlamp cone + pool) ----------
// v2 (2026-12-12, feedback Ajayy): richer character surroundings — gradient midnight sky,
// moon + halo, twinkling stars, drifting clouds, distant city glow/skyline, layered houses
// with a few dim lit windows, a closed warung, gang sign, utility poles + sagging cables,
// potted plants, puddles reflecting the lamp, foreground depth. `scroll` parallaxes the
// layers leftwards while the hero walks right, so travel direction reads clearly.
const hsh = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const mod = (a: number, n: number) => ((a % n) + n) % n;

const Dust: React.FC<{ f: number }> = ({ f }) => (
  <g fill="#cfd8ff">
    {Array.from({ length: 24 }, (_, i) => {
      const x = ((i * 173 + f * (0.35 + (i % 5) * 0.12)) % 1140) - 30;
      const y = 300 + ((i * 211 + Math.sin(f / 40 + i) * 26) % 1120);
      return <circle key={i} cx={x} cy={y} r={1.6 + (i % 3)} opacity={0.08 + (i % 4) * 0.045} />;
    })}
  </g>
);

const Sky: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <rect width={VW} height={VH} fill="url(#skyGrad)" />
    {/* stars, gentle twinkle */}
    <g fill="#dfe6ff">
      {Array.from({ length: 54 }, (_, i) => {
        const x = hsh(i * 3 + 1) * VW, y = hsh(i * 3 + 2) * 760 + 30;
        const tw = 0.35 + 0.65 * Math.abs(Math.sin(f / (26 + (i % 7) * 9) + i * 1.7));
        return <circle key={i} cx={x} cy={y} r={i % 11 === 0 ? 2.6 : 1.5} opacity={(0.25 + hsh(i) * 0.6) * tw} />;
      })}
    </g>
    {/* moon with halo + craters, thin cloud crossing it */}
    <circle cx={872} cy={292} r={185} fill="#b9c8f2" opacity={0.07} /><circle cx={872} cy={292} r={128} fill="#dfe8ff" opacity={0.09} /><circle cx={872} cy={292} r={92} fill="#dfe8ff" opacity={0.1} />
    <circle cx={872} cy={292} r={63} fill="#eef1f8" />
    <g fill="#c9d2e6" opacity={0.8}>
      <circle cx={848} cy={272} r={11} /><circle cx={892} cy={308} r={8} /><circle cx={862} cy={322} r={6} /><circle cx={900} cy={268} r={5} />
    </g>
    
    {/* drifting thin clouds */}
    {[0, 1, 2, 3].map((i) => {
      const cx = mod(hsh(i * 7 + 4) * 1400 + f * (0.22 + i * 0.07), 1500) - 210;
      const cy = [128, 208, 458, 604][i] + hsh(i * 5) * 44;
      return (
        <g key={i} fill="#232e52" opacity={0.34 - i * 0.04}>
          <ellipse cx={cx} cy={cy} rx={170} ry={17} />
          <ellipse cx={cx + 105} cy={cy + 9} rx={125} ry={14} />
          <ellipse cx={cx - 115} cy={cy + 11} rx={105} ry={12} />
        </g>
      );
    })}
    {/* distant city glow on the horizon */}
    <ellipse cx={540} cy={1120} rx={700} ry={180} fill="#7a6aa8" opacity={0.08} /><ellipse cx={540} cy={1140} rx={460} ry={120} fill="#e8a85c" opacity={0.07} />
  </g>
);

const Skyline: React.FC<{ scroll: number }> = ({ scroll }) => {
  const off = mod(scroll * 0.22, 720);
  return (
    <g>
      {[-1, 0, 1, 2].map((u) => (
        <g key={u} transform={`translate(${u * 720 - off} 0)`} fill="#1a2547">
          <path d="M0,1180 L0,1010 L70,1010 L70,950 L150,950 L150,1040 L230,1040 L230,920 L320,920 L320,1000 L410,1000 L410,960 L500,960 L500,1060 L590,1060 L590,985 L680,985 L680,1180 Z" />
          {Array.from({ length: 26 }, (_, i) => hsh(u * 40 + i) > 0.55 ? (
            <rect key={i} x={18 + hsh(i * 3 + u) * 640} y={945 + hsh(i * 5 + u) * 190} width={7} height={10} fill="#ffd9a0" opacity={0.35 + hsh(i + u) * 0.4} />
          ) : null)}
        </g>
      ))}
    </g>
  );
};

const House: React.FC<{ x: number; w: number; h: number; tone: string; seed: number; f: number }> = ({ x, w, h, tone, seed, f }) => {
  const base = GROUND, top = base - h;
  const win = (wx: number, wy: number, lit: number) => (
    <g key={`${wx}-${wy}`}>
      <rect x={wx} y={wy} width={54} height={72} fill={lit === 2 ? "#9fc4e8" : lit === 1 ? "#ffca7a" : "#1c2747"}
        opacity={lit === 2 ? 0.45 + 0.3 * Math.abs(Math.sin(f / 7 + seed)) : lit === 1 ? 0.82 : 0.9} />
      <path d={`M ${wx + 27},${wy} L ${wx + 27},${wy + 72} M ${wx},${wy + 36} L ${wx + 54},${wy + 36}`} stroke="#0a0f20" strokeWidth={5} />
      <rect x={wx - 4} y={wy - 5} width={62} height={82} fill="none" stroke="#0a0f20" strokeWidth={5} />
      {lit === 1 && <path d={`M ${wx},${wy} l 16,0 l 0,72 l -16,0 Z`} fill="#8a5a34" opacity={0.55} />}
    </g>
  );
  return (
    <g>
      <rect x={x} y={top + 54} width={w} height={h - 54} fill={tone} />
      {/* roof with tile lines + ridge */}
      <path d={`M ${x - 26},${top + 62} L ${x + w / 2},${top - 34} L ${x + w + 26},${top + 62} Z`} fill="#0d1329" />
      {[0.3, 0.55, 0.8].map((t) => (
        <path key={t} d={`M ${x - 26 + (w / 2 + 26) * t},${top + 62 - 96 * t} L ${x + w + 26 - (w / 2 + 26) * t},${top + 62 - 96 * t}`} stroke="#1e2a4f" strokeWidth={4} />
      ))}
      <rect x={x + w / 2 - 46} y={top - 40} width={92} height={12} rx={6} fill="#1e2a4f" />
      {/* wall seams */}
      <path d={`M ${x},${top + 190} L ${x + w},${top + 190} M ${x},${top + 330} L ${x + w},${top + 330}`} stroke="#000" strokeWidth={3} opacity={0.22} />
      {win(x + 34, top + 104, hsh(seed) > 0.45 ? 1 : 0)}
      {win(x + w - 88, top + 104, hsh(seed + 9) > 0.72 ? 2 : 0)}
      {h > 470 && win(x + 34, top + 244, hsh(seed + 4) > 0.6 ? 1 : 0)}
      {/* door with step + dim porch line */}
      <rect x={x + w - 96} y={base - 196} width={66} height={196} fill="#101831" stroke="#05080f" strokeWidth={5} />
      <circle cx={x + w - 44} cy={base - 100} r={5} fill="#8a93ad" />
      <rect x={x + w - 108} y={base - 14} width={90} height={14} fill="#232c4d" />
      {/* AC box + pipe, small lived-in details */}
      <rect x={x + 26} y={top + 206} width={62} height={44} fill="#2a3352" stroke="#0a0f20" strokeWidth={4} />
      <circle cx={x + 57} cy={top + 228} r={15} fill="none" stroke="#141d38" strokeWidth={5} />
    </g>
  );
};

const Warung: React.FC<{ x: number }> = ({ x }) => (
  <g>
    <rect x={x} y={GROUND - 330} width={300} height={330} fill="#141c36" />
    <path d={`M ${x - 18},${GROUND - 322} L ${x + 150},${GROUND - 410} L ${x + 318},${GROUND - 322} Z`} fill="#0c1226" />
    {/* sign board (in-scene text on a prop) */}
    <rect x={x + 34} y={GROUND - 392} width={232} height={54} rx={8} fill="#3d2c1c" stroke="#0a0f20" strokeWidth={5} />
    <text x={x + 150} y={GROUND - 355} textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight={800} fontSize={36} letterSpacing={4} fill="#e8c98a">WARUNG</text>
    {/* closed roller shutter with slats */}
    <rect x={x + 30} y={GROUND - 300} width={240} height={286} fill="#39415f" stroke="#0a0f20" strokeWidth={6} />
    {Array.from({ length: 11 }, (_, i) => (
      <path key={i} d={`M ${x + 30},${GROUND - 276 + i * 25} L ${x + 270},${GROUND - 276 + i * 25}`} stroke="#232a45" strokeWidth={5} />
    ))}
    <rect x={x + 132} y={GROUND - 52} width={36} height={16} rx={4} fill="#141a2e" />
    {/* crates + gas canister beside the shutter */}
    <g fill="#2c2418" stroke="#0a0f20" strokeWidth={4}>
      <rect x={x + 282} y={GROUND - 64} width={62} height={64} /><rect x={x + 290} y={GROUND - 118} width={50} height={54} />
    </g>
    <path d={`M ${x + 282},${GROUND - 32} L ${x + 344},${GROUND - 32} M ${x + 290},${GROUND - 91} L ${x + 340},${GROUND - 91}`} stroke="#0a0f20" strokeWidth={4} />
    <rect x={x - 34} y={GROUND - 78} width={40} height={78} rx={12} fill="#1e4d3a" stroke="#0a0f20" strokeWidth={4} />
  </g>
);

const GangSign: React.FC<{ x: number }> = ({ x }) => (
  <g>
    <rect x={x - 6} y={GROUND - 300} width={12} height={300} fill="#0a0f20" />
    <g transform={`rotate(-2 ${x} ${GROUND - 268})`}>
      <rect x={x - 8} y={GROUND - 296} width={196} height={52} rx={8} fill="#17452e" stroke="#d8e4d2" strokeWidth={4} />
      <text x={x + 90} y={GROUND - 261} textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight={800} fontSize={31} fill="#eef4e6">GG. MELATI</text>
    </g>
    <path d={`M ${x - 8},${GROUND - 226} l 118,0 l -14,13 l 14,13 l -118,0 Z`} fill="#22304f" stroke="#0a0f20" strokeWidth={4} />
  </g>
);

const Plant: React.FC<{ x: number; s?: number }> = ({ x, s = 1 }) => (
  <g transform={`translate(${x} ${GROUND + 8}) scale(${s})`}>
    <path d="M-26,-52 L26,-52 L19,0 L-19,0 Z" fill="#4a3226" stroke="#0a0f20" strokeWidth={4} strokeLinejoin="round" />
    <rect x={-29} y={-62} width={58} height={13} rx={4} fill="#5d4030" stroke="#0a0f20" strokeWidth={4} />
    <g stroke="#1e4d34" strokeWidth={7} fill="none" strokeLinecap="round">
      <path d="M0,-58 q-30,-34 -48,-30 M0,-58 q-8,-44 -26,-56 M0,-58 q4,-48 20,-62 M0,-58 q28,-30 46,-26 M0,-58 q16,-38 38,-44" />
    </g>
    <g fill="#276544">
      <ellipse cx={-48} cy={-90} rx={13} ry={7} transform="rotate(-32 -48 -90)" />
      <ellipse cx={46} cy={-86} rx={13} ry={7} transform="rotate(28 46 -86)" />
      <ellipse cx={20} cy={-122} rx={12} ry={7} transform="rotate(48 20 -122)" />
      <ellipse cx={-26} cy={-116} rx={12} ry={7} transform="rotate(-52 -26 -116)" />
    </g>
  </g>
);

const Street: React.FC<{ f: number; lampX?: number; flicker?: number; dark?: number; scroll?: number }> =
  ({ f, lampX = 800, flicker = 0, dark = 0, scroll = 0 }) => {
  const fl = flicker ? (Math.sin(f * 2.7) > 0.72 ? 0.35 : 1) : 1;
  const glow = fl * (1 - dark * 0.7);
  const unitOff = mod(scroll, 1080);
  const poleOff = mod(scroll * 0.85, 1080);
  const propOff = mod(scroll * 1.05, 720);
  const poles = [-1, 0, 1, 2].map((u) => u * 1080 + 130 - poleOff);
  return (
    <g>
      <Sky f={f} />
      <Skyline scroll={scroll} />
      {/* far house silhouettes */}
      <g fill="#0e1530" opacity={0.85}>
        {[-1, 0, 1, 2].map((u) => {
          const x = u * 720 - mod(scroll * 0.4, 720);
          return <path key={u} d={`M${x},${GROUND} L${x},1080 L${x + 170},990 L${x + 340},1080 L${x + 340},${GROUND} L${x + 430},${GROUND} L${x + 430},1120 L${x + 560},1040 L${x + 690},1120 L${x + 690},${GROUND} Z`} />;
        })}
      </g>
      {/* main street unit: warung + houses + gang sign, repeating as the hero walks */}
      {[-1, 0, 1].map((u) => {
        const x = u * 1080 - unitOff;
        return (
          <g key={u}>
            <Warung x={x + 24} />
            <House x={x + 392} w={300} h={520} tone="#182242" seed={u * 13 + 3} f={f} />
            <House x={x + 724} w={330} h={452} tone="#131c3a" seed={u * 17 + 8} f={f} />
            <GangSign x={x + 700} />
          </g>
        );
      })}
      {/* utility poles + sagging cables */}
      <g stroke="#05070f" fill="none">
        {poles.slice(0, -1).map((x, i) => (
          <g key={i} strokeWidth={4.5} opacity={0.9}>
            <path d={`M ${x},596 Q ${(x + poles[i + 1]) / 2},688 ${poles[i + 1]},596`} />
            <path d={`M ${x},636 Q ${(x + poles[i + 1]) / 2},722 ${poles[i + 1]},636`} />
            <path d={`M ${x},672 Q ${(x + poles[i + 1]) / 2},748 ${poles[i + 1]},672`} opacity={0.7} />
          </g>
        ))}
      </g>
      {poles.map((x, i) => (
        <g key={i}>
          <rect x={x - 8} y={560} width={16} height={GROUND - 560} fill="#070b18" />
          <rect x={x - 64} y={584} width={128} height={13} fill="#070b18" />
          <rect x={x - 52} y={624} width={104} height={11} fill="#070b18" />
          <rect x={x + 14} y={700} width={54} height={74} rx={8} fill="#101831" stroke="#05070f" strokeWidth={4} />
          {[-52, 0, 52].map((d) => <circle key={d} cx={x + d} cy={580} r={7} fill="#2a3352" />)}
        </g>
      ))}
      {/* ground: sidewalk, curb, asphalt */}
      <rect y={GROUND} width={VW} height={VH - GROUND} fill="#171e36" />
      <rect y={GROUND} width={VW} height={64} fill="#212a4a" />
      {Array.from({ length: 14 }, (_, i) => {
        const x = i * 90 - mod(scroll, 90);
        return <path key={i} d={`M ${x},${GROUND + 4} L ${x - 14},${GROUND + 62}`} stroke="#141c36" strokeWidth={5} />;
      })}
      <rect y={GROUND + 64} width={VW} height={12} fill="#2b3560" />
      {Array.from({ length: 6 }, (_, i) => {
        const x = i * 210 - mod(scroll * 1.15, 210);
        return <rect key={i} x={x} y={GROUND + 196} width={104} height={13} rx={6} fill="#c8cfdf" opacity={0.16} />;
      })}
      <path d={`M 120,${GROUND + 120} l 90,16 l 60,-8 M 760,${GROUND + 150} l 110,10 l 54,-14`} stroke="#0d1329" strokeWidth={5} fill="none" opacity={0.8} />
      {/* near props passing by: plants, bin, fence bits */}
      {[-1, 0, 1, 2].map((u) => {
        const x = u * 720 - propOff;
        return (
          <g key={u}>
            <Plant x={x + 150} s={0.95} />
            <Plant x={x + 560} s={0.75} />
            <g>
              <path d={`M ${x + 330},${GROUND + 6} l 8,-86 l 58,0 l 8,86 Z`} fill="#1c3a30" stroke="#05070f" strokeWidth={5} strokeLinejoin="round" />
              <rect x={x + 332} y={GROUND - 96} width={72} height={14} rx={5} fill="#26503f" stroke="#05070f" strokeWidth={4} />
            </g>
          </g>
        );
      })}
      {/* puddles reflecting the lamp */}
      <g>
        <ellipse cx={lampX - 40} cy={GROUND + 128} rx={210} ry={30} fill="#2c3a66" opacity={0.75} />
        <ellipse cx={lampX - 40} cy={GROUND + 124} rx={150} ry={19} fill="#ffd98a" opacity={0.2 * glow} />
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={lampX - 120 + i * 52 + Math.sin(f / 9 + i * 2) * 7} y={GROUND + 112 + i * 9} width={44 - i * 6} height={5} rx={2.5} fill="#ffe9b0" opacity={(0.4 - i * 0.08) * glow} />
        ))}
        <ellipse cx={210} cy={GROUND + 238} rx={150} ry={22} fill="#26335c" opacity={0.6} />
        <ellipse cx={210} cy={GROUND + 234} rx={92} ry={12} fill="#aebfe8" opacity={0.14} />
      </g>
      {/* streetlamp: the one motivated light */}
      <g>
        <polygon points={`${lampX - 58},548 ${lampX - 400},${GROUND + 40} ${lampX + 290},${GROUND + 40}`} fill="url(#coneGrad)" opacity={glow} />
        <ellipse cx={lampX - 58} cy={GROUND + 40} rx={345} ry={56} fill="#ffd98a" opacity={0.1 * glow} /><ellipse cx={lampX - 58} cy={GROUND + 40} rx={225} ry={38} fill="#ffd98a" opacity={0.13 * glow} />
        <rect x={lampX - 8} y={548} width={16} height={GROUND - 548} fill="#05070f" />
        <rect x={lampX - 22} y={GROUND - 66} width={44} height={66} fill="#0a0f20" />
        <path d={`M${lampX},556 q0,-48 -58,-48`} stroke="#05070f" strokeWidth={14} fill="none" strokeLinecap="round" />
        <path d={`M ${lampX - 92},${500} L ${lampX - 24},${500} L ${lampX - 36},${534} L ${lampX - 80},${534} Z`} fill="#0a0f20" />
        <circle cx={lampX - 58} cy={540} r={23} fill="#ffe9b0" opacity={glow} />
        <circle cx={lampX - 58} cy={540} r={84} fill="#ffe9b0" opacity={0.13 * glow} /><circle cx={lampX - 58} cy={540} r={52} fill="#ffe9b0" opacity={0.18 * glow} />
      </g>
      <Dust f={f} />
      {/* foreground depth: dark foliage corners */}
      <g fill="#060a16" opacity={0.92}>
        <path d={`M0,${VH} L0,${VH - 120} q26,-58 18,-118 q30,44 52,30 q-8,62 20,102 q30,-20 34,8 l0,98 Z`} />
        <path d={`M${VW},${VH} L${VW},${VH - 140} q-28,-54 -20,-112 q-28,46 -52,32 q8,64 -20,104 q-28,-18 -32,10 l0,106 Z`} />
      </g>
      {dark > 0 && <rect width={VW} height={VH} fill="#04060d" opacity={dark * 0.55} />}
    </g>
  );
};

const Note: React.FC<{ x: number; y: number; t: number; s?: number; color?: string }> = ({ x, y, t, s = 1, color = "#ffe9b0" }) => {
  if (t <= 0 || t >= 1) return null;
  const k = Math.sin(Math.min(1, t) * Math.PI);
  return (
    <g transform={`translate(${x + t * 46} ${y - t * 120}) scale(${s * (0.6 + 0.4 * k)})`} opacity={k}>
      <ellipse cx={0} cy={0} rx={17} ry={12} fill={color} transform="rotate(-18)" />
      <rect x={13} y={-64} width={6} height={64} fill={color} />
      <path d="M19,-64 q30,8 22,36 q-4,-20 -22,-24 Z" fill={color} />
    </g>
  );
};
const Notes: React.FC<{ f: number; at: number; x: number; y: number; color?: string; s?: number }> = ({ f, at, x, y, color, s }) => (
  <g>{[0, 16, 32].map((d, i) => <Note key={i} x={x + i * 34} y={y - i * 14} t={(f - at - d) / 55} color={color} s={s} />)}</g>
);

// faint answering silhouette — no face, but a readable figure: long coat, raised collar,
// scarf tail, bent arms, striding legs, pale rim light on the lamp side (v2 upgrade)
const Silhouette: React.FC<{ x: number; y: number; s: number; opacity?: number; tilt?: number }> = ({ x, y, s, opacity = 0.85, tilt = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={opacity}>
    <ellipse cx={0} cy={3} rx={78} ry={12} fill="#000" opacity={0.38} />
    {/* striding legs + shoes */}
    <path d="M-13,-148 L-34,-72 L-30,-10 M15,-148 L30,-78 L48,-12" stroke="#070a14" strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M-46,-6 q20,-10 34,-2 l2,8 l-38,0 Z M36,-8 q20,-8 32,0 l2,8 l-36,0 Z" fill="#070a14" />
    {/* long coat with shoulders, waist, flared hem */}
    <path d="M-52,-276 Q-30,-300 0,-300 Q30,-300 52,-276 L44,-196 L60,-118 Q0,-104 -60,-118 L-44,-196 Z" fill="#070a14" />
    {/* bent arms hanging, hands */}
    <path d="M-48,-268 L-72,-196 L-62,-128 M48,-268 L70,-200 L58,-132" stroke="#070a14" strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx={-62} cy={-122} r={13} fill="#070a14" /><circle cx={58} cy={-126} r={13} fill="#070a14" />
    {/* raised collar + scarf tail */}
    <path d="M-34,-292 L0,-268 L34,-292 L28,-316 Q0,-330 -28,-316 Z" fill="#070a14" />
    <path d="M22,-286 q26,34 18,86 l-20,-6 q2,-44 -10,-72 Z" fill="#070a14" />
    {/* head: round with a hint of jaw, still faceless */}
    <g transform={`rotate(${tilt} 0 -306)`}>
      <path d="M-60,-352 a60,60 0 1,1 120,0 q-4,34 -30,46 q-30,12 -60,0 q-26,-12 -30,-46 Z" fill="#070a14" />
      <path d="M-58,-368 q10,-42 58,-44" stroke="#8fa5d6" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.55} />
    </g>
    {/* rim light down the lamp side so the shape separates from the dark */}
    <path d="M50,-272 L42,-196 L58,-122 M48,-264 L68,-202" stroke="#8fa5d6" strokeWidth={4.5} fill="none" strokeLinecap="round" opacity={0.45} />
  </g>
);

const Vignette: React.FC<{ strength?: number }> = ({ strength = 0.5 }) => (
  <rect width={VW} height={VH} fill="url(#vig)" opacity={strength} />
);
const Defs: React.FC = () => (
  <svg width={0} height={0} style={{ position: "absolute" }}>
    <defs>
      <radialGradient id="vig" cx="50%" cy="46%" r="75%">
        <stop offset="55%" stopColor="#000" stopOpacity="0" />
        <stop offset="100%" stopColor="#000" stopOpacity="0.85" />
      </radialGradient>
      <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#0a0f26" />
        <stop offset="42%" stopColor="#141d3f" />
        <stop offset="72%" stopColor="#1d2a52" />
        <stop offset="100%" stopColor="#2a3358" />
      </linearGradient>
      <radialGradient id="moonHalo" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#dfe8ff" stopOpacity="0.34" />
        <stop offset="55%" stopColor="#b9c8f2" stopOpacity="0.13" />
        <stop offset="100%" stopColor="#b9c8f2" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="horizonGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#e8a85c" stopOpacity="0.17" />
        <stop offset="60%" stopColor="#7a6aa8" stopOpacity="0.09" />
        <stop offset="100%" stopColor="#7a6aa8" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="coneGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#ffd98a" stopOpacity="0.30" />
        <stop offset="70%" stopColor="#ffd98a" stopOpacity="0.13" />
        <stop offset="100%" stopColor="#ffd98a" stopOpacity="0.05" />
      </linearGradient>
      <radialGradient id="poolGrad" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#ffd98a" stopOpacity="0.34" />
        <stop offset="70%" stopColor="#ffd98a" stopOpacity="0.13" />
        <stop offset="100%" stopColor="#ffd98a" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="lampGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#ffe9b0" stopOpacity="0.55" />
        <stop offset="100%" stopColor="#ffe9b0" stopOpacity="0" />
      </radialGradient>
    </defs>
  </svg>
);

const Hero: React.FC<{ f: number; x: number; s?: number; mood?: any; walk?: number; facing?: 1 | -1; look?: [number, number]; sweat?: number; armL?: number; armR?: number; elbowL?: number; elbowR?: number; headTilt?: number; ground?: number }> =
  ({ f, x, s = 1.55, mood = "neutral", walk, facing = 1, look = [0, 0], sweat = 0, armL, armR, elbowL, elbowR, headTilt = 0, ground = GROUND }) => (
    <Figure x={x} y={ground} s={s} facing={facing} coat={COAT} hair="tuft" mood={mood} look={look}
      blink={blinkAt(f, 3)} walk={walk} sweat={sweat} armL={armL} armR={armR} elbowL={elbowL} elbowR={elbowR} headTilt={headTilt} />
  );

export const SiulFilm: React.FC = () => {
  const f = useCurrentFrame();
  const drift = (amp = 7) => `translate(${Math.sin(f / 47) * amp} ${Math.cos(f / 61) * amp * 0.7}) rotate(${Math.sin(f / 83) * 0.22} 540 960)`;
  const shake = f >= 1478 && f < 1492 ? Math.sin((f - 1478) * 2.4) * 18 * (1 - (f - 1478) / 14) : 0;
  const dip = (f >= 1388 && f < 1390) ? 1 : 0;
  const fadeIn = ramp(f, 0, 10);
  const fadeOut = 1 - ramp(f, FILM_FRAMES - 18, FILM_FRAMES - 2);

  const shots: ShotDef[] = [
    { from: 0, to: 132, z0: 1, z1: 1.07, fx: 430, fy: 1050, render: (sf) => (
      <g transform={drift()}><Street f={f} scroll={sf * 1.7} />
        <Hero f={f} x={keys(sf, [[0, 240], [132, 470]])} mood="happy" walk={f * 0.32} look={[6, -2]} />
        <Notes f={f} at={26} x={560} y={760} />
      </g>) },
    { from: 132, to: 249, z0: 1.05, z1: 1.12, fx: 480, fy: 1000, render: (sf) => (
      <g transform={drift()}><Street f={f} lampX={760} scroll={230 + sf * 1.1} />
        <Hero f={f} x={keys(sf, [[0, 470], [117, 560]])} s={1.7} mood="neutral" walk={f * 0.3} look={[-7, 0]} headTilt={keys(sf, [[40, 0], [70, -7], [100, 0]])} />
      </g>) },
    { from: 249, to: 364, z0: 1, z1: 1.05, fx: 540, fy: 1100, render: (sf) => (
      <g transform={drift()}><Street f={f} flicker={1} scroll={380 + sf * 1.9} />
        <Hero f={f} x={keys(sf, [[0, 300], [115, 520]])} s={1.25} mood="neutral" walk={f * 0.32} />
      </g>) },
    { from: 364, to: 473, z0: 1.08, z1: 1.16, fx: 420, fy: 950, render: (sf) => (
      <g transform={drift(5)}><Street f={f} lampX={700} scroll={620 + sf * 2.6} />
        <Hero f={f} x={420} s={1.95} mood="happy" walk={f * 0.3} look={[8, -3]} headTilt={-4} />
        <Notes f={f} at={388} x={560} y={700} s={1.2} />
      </g>) },
    { from: 473, to: 570, z0: 1, z1: 1.06, fx: 540, fy: 1050, render: (sf) => (
      <g transform={drift()}><Street f={f} lampX={600} dark={ramp(sf, 20, 70) * 0.5} scroll={920} />
        <Silhouette x={905} y={GROUND} s={1.05} opacity={0.55 * ramp(sf, 24, 60)} />
        <Hero f={f} x={430} s={1.6} mood={sf < 30 ? "happy" : "surprised"} look={[10, -2]} />
        <Notes f={f} at={500} x={830} y={900} color="#9fb4e8" s={0.85} />
      </g>) },
    { from: 570, to: 667, z0: 1.12, z1: 1.2, fx: 470, fy: 920, render: (sf) => (
      <g transform={drift(5)}><Street f={f} lampX={760} dark={0.35} scroll={980} />
        <Hero f={f} x={470} s={2.15} mood="worried" look={[keys(sf, [[0, 10], [35, -10], [70, 10]]), 0]} sweat={ramp(sf, 30, 80) * 0.7} />
      </g>) },
    { from: 667, to: 738, z0: 1.06, z1: 1.12, fx: 470, fy: 1000, render: (sf) => (
      <g transform={drift()}><Street f={f} lampX={760} scroll={1040} />
        <Hero f={f} x={470} s={1.8} mood="happy" look={[0, -4]}
          armL={keys(sf, [[0, -10], [26, -95], [55, -10]])} armR={keys(sf, [[0, 10], [26, 95], [55, 10]])}
          elbowL={-25} elbowR={-25} headTilt={5} />
      </g>) },
    { from: 738, to: 835, z0: 1.1, z1: 1.18, fx: 430, fy: 940, render: (sf) => (
      <g transform={drift(5)}><Street f={f} lampX={710} scroll={1120 + sf * 2.6} />
        <Hero f={f} x={430} s={2.0} mood="happy" look={[8, -3]} headTilt={-5} />
        <Notes f={f} at={762} x={580} y={680} s={1.25} />
      </g>) },
    { from: 835, to: 935, z0: 1, z1: 1.07, fx: 540, fy: 1050, render: (sf) => (
      <g transform={drift()}><Street f={f} lampX={600} dark={0.45} scroll={1420} />
        <Silhouette x={850} y={GROUND} s={1.45} opacity={0.8 * ramp(sf, 10, 45)} />
        <Hero f={f} x={400} s={1.65} mood="surprised" look={[11, -2]} sweat={0.5} />
        <Notes f={f} at={862} x={730} y={820} color="#9fb4e8" />
      </g>) },
    { from: 935, to: 1018, z0: 1.04, z1: 1.1, fx: 540, fy: 900, render: () => (
      <g transform={drift(5)}><Street f={f} lampX={600} dark={0.4} scroll={1480} />
        <Hero f={f} x={330} s={1.8} mood="worried" look={[10, -6]} sweat={0.7} />
        <Silhouette x={830} y={GROUND} s={1.5} opacity={0.8} tilt={6} />
        <Notes f={f} at={945} x={450} y={700} s={1.1} />
        <Notes f={f} at={972} x={700} y={700} color="#9fb4e8" s={1.1} />
      </g>) },
    { from: 1018, to: 1103, z0: 1.08, z1: 1.15, fx: 560, fy: 950, render: (sf) => (
      <g transform={drift(5)}><Street f={f} lampX={600} dark={0.5} scroll={1540} />
        <Hero f={f} x={380} s={1.9} mood="worried" look={[11, 0]} sweat={0.9} headTilt={keys(sf, [[0, 0], [30, 9], [60, 9]])} />
        <Silhouette x={820} y={GROUND} s={1.55} opacity={0.85} tilt={keys(sf, [[0, 0], [48, 0], [78, 9]])} />
      </g>) },
    { from: 1103, to: 1196, z0: 1.05, z1: 1.12, fx: 500, fy: 1000, render: (sf) => (
      <g transform={drift()}><Street f={f} lampX={820} dark={0.25} scroll={1620} />
        <Hero f={f} x={500} s={1.85} mood="surprised" facing={sf < 14 ? 1 : -1} look={[-9, -2]} sweat={0.8}
          armL={keys(sf, [[0, -10], [14, -60], [40, -25]])} armR={keys(sf, [[0, 10], [14, 60], [40, 25]])} />
      </g>) },
    { from: 1196, to: 1288, z0: 1.14, z1: 1.22, fx: 480, fy: 900, render: () => (
      <g transform={drift(3)}><Street f={f} lampX={780} dark={0.55} scroll={1680} />
        <Hero f={f} x={480} s={2.25} mood="worried" look={[0, 3]} sweat={1} armL={-4} armR={4} />
      </g>) },
    { from: 1288, to: 1392, z0: 1.18, z1: 1.3, fx: 500, fy: 880, render: (sf) => {
      const pulse = 1 + Math.max(0, Math.sin(sf / 9)) * 0.012;
      return (
      <g transform={`${drift(3)} translate(500 900) scale(${pulse}) translate(-500 -900)`}><Street f={f} lampX={800} dark={0.65} scroll={1740} />
        <Hero f={f} x={500} s={2.45} mood="worried" look={[6, 4]} sweat={1} armL={-38} armR={38} elbowL={-70} elbowR={-70} />
      </g>); } },
    { from: 1392, to: 1478, z0: 1.1, z1: 1.2, fx: 480, fy: 920, render: (sf) => (
      <g transform={drift(4)}><Street f={f} lampX={620} dark={0.7} scroll={1800} />
        <Silhouette x={keys(sf, [[0, 900], [86, 760]])} y={GROUND} s={1.9} opacity={0.9 * ramp(sf, 8, 55)} tilt={8} />
        <Hero f={f} x={440} s={2.1} mood="worried" look={[11, 2]} sweat={1} />
      </g>) },
    { from: 1478, to: 1554, z0: 1.16, z1: 1.24, fx: 470, fy: 900, render: () => (
      <g transform={`translate(${shake} 0) ${drift(3)}`}><Street f={f} lampX={880} dark={0.75} scroll={1860} />
        <Silhouette x={740} y={GROUND} s={2.05} opacity={0.92} tilt={12} />
        <Hero f={f} x={430} s={2.2} mood="surprised" look={[12, -2]} sweat={1}
          armL={-70} armR={70} elbowL={-30} elbowR={-30} />
        <Notes f={f} at={1482} x={610} y={640} color="#c7d4ff" s={0.9} />
      </g>) },
    { from: 1554, to: FILM_FRAMES, z0: 1.12, z1: 1.18, fx: 500, fy: 930, render: (sf) => (
      <g transform={drift(4)}><Street f={f} lampX={800} dark={0.35} scroll={1920} />
        <Hero f={f} x={500} s={2.2} mood="worried" look={[0, 0]} sweat={0.6} headTilt={keys(sf, [[0, 6], [60, 0]])} />
      </g>) },
  ];

  return (
    <AbsoluteFill style={{ background: "#101527" }}>
      <Defs />
      <div style={{ position: "absolute", inset: 0, opacity: fadeIn * fadeOut }}>
        <Shots f={f} shots={shots} />
        <svg width={VW} height={VH} viewBox={`0 0 ${VW} ${VH}`} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
          <Vignette strength={f >= 1288 && f < 1554 ? 0.75 : 0.5} />
        </svg>
      </div>
      {dip === 1 && <AbsoluteFill style={{ background: "#000" }} />}
      <Captions f={f} words={WORDS} chunks={CHUNKS} y={1360} />
      <Soundtrack total={FILM_FRAMES} voice={staticFile("projects/siul-malam/narration.wav")} voiceAt={0}
        voiceEnd={VOICE_END} amb="amb_night" ambVol={0.55}
        sfx={[
          [24, "sfx_whistle_hero", 0.4],
          [386, "sfx_whistle_hero", 0.55],
          [498, "sfx_whistle_far", 0.85],
          [760, "sfx_whistle_short", 0.55],
          [860, "sfx_whistle_close", 0.7],
          [1292, "sfx_heartbeat", 0.5],
          [1452, "sfx_whistle_final", 0.8],
        ]} />
    </AbsoluteFill>
  );
};
