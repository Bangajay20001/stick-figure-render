import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Human, Shots, ShotDef, Captions, blinkAt, ramp, pop, clamp01, lerp, eio, mix, VW, VH, INK } from "./kit";
import { WORDS, CHUNKS, CUES } from "./words";

// Edukasi kartun Ep04 "Wabah Tawa Tanganyika" (Kashasha, 1962).
// NADA HORMAT: bukan bahan lelucon — wajah lelah/cemas/menangis, BUKAN tertawa bahagia.
// Visual saja (premix voice/voice.mp3 di-mux farm). Kamera DIAM per shot, benda dunia
// ter-anchor, kaki napak + bayangan kontak, arah jalan searah hadap, dunia luas berlapis.
export const FILM_FRAMES = 2677;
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
        <stop offset="60%" stopColor="#000" stopOpacity="0" /><stop offset="100%" stopColor="#000" stopOpacity="0.32" />
      </radialGradient>
    </defs>
    <rect width={VW} height={VH} fill={`url(#${id})`} />
  </g>
);
const Vig: React.FC<{ id: string }> = ({ id }) => <rect width={VW} height={VH} fill={`url(#${id}v)`} pointerEvents="none" />;
const Sun: React.FC<{ x?: number; y?: number; warm?: boolean }> = ({ x = 880, y = 250, warm }) => (
  <g>
    <polygon points={`${x},${y} ${x - 560},${G} ${x + 240},${G}`} fill="#ffe9a8" opacity={0.12} />
    <ellipse cx={x - 160} cy={G} rx={400} ry={42} fill="#ffe9a8" opacity={0.18} />
    <circle cx={x} cy={y} r={150} fill="#ffd94d" opacity={0.18} />
    <circle cx={x} cy={y} r={92} fill={warm ? "#ffb84d" : "#ffd94d"} stroke={INK} strokeWidth={7} />
    <circle cx={x - 28} cy={y - 30} r={18} fill="#fff3b0" opacity={0.85} />
  </g>
);
const Cloud: React.FC<{ x: number; y: number; s?: number; tone?: string }> = ({ x, y, s = 1, tone = "#ffffff" }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill={tone} opacity={0.92}>
    <ellipse cx={0} cy={0} rx={120} ry={44} /><ellipse cx={-78} cy={14} rx={80} ry={34} /><ellipse cx={82} cy={14} rx={86} ry={36} />
  </g>
);
// Danau Victoria jauh + bukit: lapisan dunia luas, diam ter-anchor
const LakeHills: React.FC<{ sunset?: boolean }> = ({ sunset }) => (
  <g>
    <path d={`M0,${G - 470} Q 280,${G - 620} 580,${G - 500} Q 860,${G - 630} 1080,${G - 520} L1080,${G - 330} L0,${G - 330} Z`}
      fill={sunset ? "#7d5a6e" : "#5d8a6e"} opacity={0.8} />
    <rect x={0} y={G - 360} width={VW} height={120} fill={sunset ? "#e8a06a" : "#4fa8d8"} opacity={0.9} />
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <path key={i} d={`M ${60 + i * 180},${G - 330 + (i % 3) * 28} q 40,-12 80,0`} stroke="#dff2ff" strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.75} />
    ))}
  </g>
);
// pohon akasia payung ter-anchor; daun bergoyang halus (atmosfer), batang diam
const Acacia: React.FC<{ x: number; y?: number; s?: number; f: number }> = ({ x, y = G, s = 1, f }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0,0 Q -10,-220 -70,-380 M0,0 Q 4,-240 30,-400 M0,0 Q 26,-210 120,-350" stroke="#5b4028" strokeWidth={34} fill="none" strokeLinecap="round" />
    <g fill="#4d7d3a">
      {[-190, -70, 60, 180].map((cx, i) => (
        <ellipse key={i} cx={cx + Math.sin(f / 32 + i * 2) * 5} cy={-420 - (i % 2) * 26} rx={150} ry={52} opacity={0.94} />
      ))}
    </g>
    <g fill="#5f9448">
      {[-130, 0, 130].map((cx, i) => (
        <ellipse key={i} cx={cx + Math.sin(f / 27 + i) * 5} cy={-452 - (i % 2) * 18} rx={110} ry={40} opacity={0.92} />
      ))}
    </g>
  </g>
);
const Ground: React.FC<{ tone?: string }> = ({ tone = "#c98a4e" }) => (
  <g>
    <rect x={0} y={G - 240} width={VW} height={VH - G + 240} fill={tone} />
    <path d={`M0,${G - 240} L1080,${G - 240} L1080,${G - 150} Q 540,${G - 210} 0,${G - 150} Z`} fill="#7da653" />
    {Array.from({ length: 44 }, (_, i) => (
      <ellipse key={i} cx={hsh(i * 13) * 1080} cy={G - 60 + hsh(i * 7) * 380} rx={16 + hsh(i) * 30} ry={6} fill="#000" opacity={0.09} />
    ))}
    {/* rumput savana bergoyang angin */}
    <g stroke="#8fbf5e" strokeWidth={7} strokeLinecap="round">
      {Array.from({ length: 30 }, (_, i) => {
        const x = (i / 29) * 1140 - 30 + (hsh(i * 5) - 0.5) * 26;
        const sway = Math.sin(i * 1.7) * 8;
        return <path key={i} d={`M ${x},${G + 150 + (i % 3) * 70} q ${sway},-44 ${sway * 1.8},-78`} fill="none" opacity={0.8} />;
      })}
    </g>
  </g>
);
const Dust: React.FC<{ f: number; n?: number }> = ({ f, n = 24 }) => (
  <g fill="#ffe9c4">
    {Array.from({ length: n }, (_, i) => {
      const x = mod(hsh(i * 3 + 1) * 1180 + f * (0.6 + (i % 4) * 0.2), 1180) - 50;
      const y = 300 + mod(hsh(i * 7) * 1150 + Math.sin(f / 34 + i) * 24, 1180);
      return <circle key={i} cx={x} cy={y} r={2 + (i % 3) * 1.4} opacity={0.15 + (i % 4) * 0.06} />;
    })}
  </g>
);
// bangunan sekolah asrama sederhana 1962, ter-anchor
const School: React.FC<{ x?: number; y?: number; s?: number; doorOpen?: boolean }> = ({ x = 540, y = G - 120, s = 1, doorOpen = true }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-430} y={-330} width={860} height={330} fill="#f2e2c4" stroke="#fff" strokeWidth={20} />
    <rect x={-430} y={-330} width={860} height={330} fill="#f2e2c4" stroke={INK} strokeWidth={8} />
    <polygon points="-480,-330 0,-470 480,-330" fill="#a84a38" stroke="#fff" strokeWidth={18} strokeLinejoin="round" />
    <polygon points="-480,-330 0,-470 480,-330" fill="#a84a38" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <g stroke="#8a3a2c" strokeWidth={7}><path d="M-360,-368 L360,-368 M-240,-404 L240,-404" /></g>
    {[-330, -190, 190, 330].map((wx) => (
      <g key={wx}>
        <rect x={wx - 52} y={-260} width={104} height={140} fill="#bfe6f7" stroke={INK} strokeWidth={7} />
        <path d={`M ${wx},-260 L ${wx},-120 M ${wx - 52},-190 L ${wx + 52},-190`} stroke={INK} strokeWidth={6} />
      </g>
    ))}
    <rect x={-62} y={-230} width={124} height={230} fill={doorOpen ? "#3a2a1c" : "#6e4a2c"} stroke={INK} strokeWidth={8} />
    {!doorOpen && <circle cx={38} cy={-112} r={11} fill="#e8c33d" stroke={INK} strokeWidth={5} />}
    <rect x={-430} y={-52} width={860} height={52} fill="#d8b98a" stroke={INK} strokeWidth={6} />
  </g>
);
const Yard: React.FC<{ f: number; id: string; sunset?: boolean; school?: boolean; doorOpen?: boolean }> =
  ({ f, id, sunset, school = true, doorOpen = true }) => (
    <g>
      <Sky id={id} top={sunset ? "#3a4a7d" : "#3f8fd2"} mid={sunset ? "#e87a4d" : "#8fd0f2"} bot={sunset ? "#ffd98a" : "#eaf6ff"} />
      <Sun warm={sunset} x={sunset ? 840 : 880} y={sunset ? 540 : 250} />
      <Cloud x={220} y={230} s={0.9} tone={sunset ? "#ffd9c4" : "#ffffff"} />
      <Cloud x={600} y={140} s={0.6} tone={sunset ? "#ffc4a8" : "#ffffff"} />
      <LakeHills sunset={sunset} />
      <Ground tone={sunset ? "#a86e3a" : "#c98a4e"} />
      {school && <School doorOpen={doorOpen} />}
      <Acacia x={92} f={f} s={0.9} />
      <Acacia x={1006} f={f} s={0.7} />
    </g>
  );
const Card: React.FC<{ x: number; y: number; scale: number; text: string; sub?: string; big?: number }> =
  ({ x, y, scale, text, sub, big = 84 }) => (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <rect x={-340} y={sub ? -118 : -88} width={680} height={sub ? 236 : 176} rx={30} fill="#f7ead0" stroke="#fff" strokeWidth={18} />
      <rect x={-340} y={sub ? -118 : -88} width={680} height={sub ? 236 : 176} rx={30} fill="#f7ead0" stroke={INK} strokeWidth={8} />
      <text x={0} y={sub ? -6 : 32} textAnchor="middle" fontFamily="Arial, Helvetica, sans-serif" fontWeight={900} fontSize={big} fill="#3a2a18">{text}</text>
      {sub && <text x={0} y={72} textAnchor="middle" fontFamily="Arial, Helvetica, sans-serif" fontWeight={800} fontSize={52} fill="#8a5a28">{sub}</text>}
    </g>
  );
// interior kelas: dinding, papan tulis, jendela cahaya bermotif, meja
const Classroom: React.FC<{ f: number; id: string }> = ({ f, id }) => (
  <g>
    <Sky id={id} top="#e8d9b8" mid="#e2cfa6" bot="#d8bc8c" />
    <rect x={0} y={G - 60} width={VW} height={VH - G + 60} fill="#b98a5a" />
    <g stroke="#9d7346" strokeWidth={8}>{[0, 1, 2, 3].map((i) => <path key={i} d={`M0,${G + 60 + i * 110} L1080,${G + 60 + i * 110}`} />)}</g>
    <rect x={120} y={330} width={640} height={430} rx={18} fill="#2e4a3e" stroke="#fff" strokeWidth={18} />
    <rect x={120} y={330} width={640} height={430} rx={18} fill="#2e4a3e" stroke={INK} strokeWidth={8} />
    <g stroke="#eaf6ff" strokeWidth={9} strokeLinecap="round" opacity={0.85}>
      <path d="M190,450 L560,450 M190,540 L660,540 M190,630 L470,630" />
    </g>
    <text x={440} y={410} textAnchor="middle" fontFamily="Arial, Helvetica, sans-serif" fontWeight={900} fontSize={56} fill="#ffe9a8">1962</text>
    {/* jendela + kerucut cahaya pagi (satu cahaya bermotif, diam) */}
    <rect x={830} y={330} width={180} height={380} fill="#bfe6f7" stroke={INK} strokeWidth={8} />
    <path d="M920,330 L920,710 M830,520 L1010,520" stroke={INK} strokeWidth={7} />
    <polygon points={`830,380 1010,380 700,${G + 120} 300,${G + 120}`} fill="#ffe9a8" opacity={0.16} />
    <ellipse cx={500} cy={G + 120} rx={330} ry={40} fill="#ffe9a8" opacity={0.2} />
  </g>
);
const Desk: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-150} y={-120} width={300} height={36} rx={10} fill="#8a5f36" stroke="#fff" strokeWidth={14} />
    <rect x={-150} y={-120} width={300} height={36} rx={10} fill="#8a5f36" stroke={INK} strokeWidth={7} />
    <path d="M-118,-84 L-118,0 M118,-84 L118,0" stroke="#6e4a2c" strokeWidth={22} strokeLinecap="round" />
    <rect x={-58} y={-152} width={116} height={34} rx={7} fill="#4d7fa8" stroke={INK} strokeWidth={6} />
  </g>
);
const Bench: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-230} y={-110} width={460} height={34} rx={12} fill="#8a5f36" stroke="#fff" strokeWidth={14} />
    <rect x={-230} y={-110} width={460} height={34} rx={12} fill="#8a5f36" stroke={INK} strokeWidth={7} />
    <path d="M-180,-76 L-180,0 M180,-76 L180,0" stroke="#6e4a2c" strokeWidth={24} strokeLinecap="round" />
  </g>
);

// karakter: siswi berseragam sederhana, guru, dokter — wajah lelah/cemas (hormat)
const GIRL = (skin: string) => ({ shirt: "#f7f3e8", pants: skin, skirt: "#2e4a7d", hat: "none" as const, hair: "short" as const, skin });
const TEACHER = { shirt: "#2e7d74", pants: "#6e2f3a", skirt: "#6e2f3a", hat: "none" as const, hair: "bun" as const, skin: "#6b3f24" };
const DOCTOR = { shirt: "#4d7fa8", pants: "#5a5a66", hat: "none" as const, hair: "short" as const, hairColor: "#4a4a52", skin: "#8a5a36", coat: true };

const bounds = CUES.map((c) => Math.max(0, c - 6));
const shot = (i: number, render: ShotDef["render"]): ShotDef => ({
  from: i === 0 ? 0 : bounds[i], to: i === CUES.length - 1 ? FILM_FRAMES : bounds[i + 1], render,
});

const shots: ShotDef[] = [
  // 1 hook: depan sekolah, siswi lelah, guru cemas, kartu "14 SEKOLAH TUTUP"
  shot(0, (f) => (
    <g>
      <Yard f={f} id="s1" />
      <Human x={300} y={G + 66} s={0.92} {...GIRL("#7a4a2c")} mood="sad" blink={blinkAt(f, 1)} look={[2, 10]} tear={0.9} armL={-30} armR={30} elbowL={-50} elbowR={-50} bob={Math.sin(f / 22) * 4} />
      <Human x={560} y={G + 84} s={1.0} {...GIRL("#8a5a36")} mood="worried" blink={blinkAt(f, 3)} look={[0, 8]} armL={-96} elbowL={-120} armR={30} bob={Math.sin(f / 19 + 2) * 4} />
      <Human x={830} y={G + 66} s={0.94} {...TEACHER} mood="worried" blink={blinkAt(f, 5)} look={[-10, 2]} armL={-70} elbowL={-60} armR={36} sweat={0.7} />
      <g transform={`translate(540 400) scale(${pop(f, 6)})`}>
        <rect x={-470} y={-84} width={940} height={168} rx={30} fill="#f7ead0" stroke="#fff" strokeWidth={18} />
        <rect x={-470} y={-84} width={940} height={168} rx={30} fill="#f7ead0" stroke={INK} strokeWidth={8} />
        <text x={0} y={26} textAnchor="middle" fontFamily="Arial, Helvetica, sans-serif" fontWeight={900} fontSize={55} fill="#3a2a18">Kashasha, Tanganyika — 1962</text>
      </g>
      <Card x={540} y={640} scale={pop(f, 40) * 0.82} text="14 SEKOLAH" sub="TUTUP" big={96} />
      <Dust f={f} /><Vig id="s1" />
    </g>
  )),
  // 2 bukan tawa senang: close-up wajah lelah + guru cemas di samping
  shot(1, (f) => (
    <g>
      <Yard f={f} id="s2" />
      <Human x={430} y={G + 110} s={1.22} {...GIRL("#7a4a2c")} mood="sad" blink={blinkAt(f, 7)} look={[0, 12]} tear={1} armL={-34} armR={34} elbowL={-90} elbowR={-90} bob={Math.sin(f / 24) * 5} />
      <Human x={850} y={G + 80} s={0.96} {...TEACHER} mood="worried" blink={blinkAt(f, 9)} look={[-12, 4]} armL={-104} elbowL={-24} armR={30} />
      <Card x={540} y={500} scale={pop(f, 18)} text="BUKAN TAWA" sub="SENANG" big={92} />
      <Dust f={f} /><Vig id="s2" />
    </g>
  )),
  // 3 Kashasha 1962: establishing, siswi berjalan masuk searah hadap
  shot(2, (f) => (
    <g>
      <Yard f={f} id="s3" />
      {[0, 1, 2].map((i) => {
        const x = 120 + i * 150 + ramp(f, 0, 150) * 260;
        return <Human key={i} x={x} y={G + 60 + (i % 2) * 40} s={0.8 - i * 0.05} {...GIRL(["#7a4a2c", "#8a5a36", "#6b3f24"][i])}
          mood="neutral" blink={blinkAt(f, i * 4)} look={[8, 2]} walk={f / 4.6 + i * 2.2} />;
      })}
      <Card x={540} y={520} scale={pop(f, 26)} text="KASHASHA" sub="30 JANUARI 1962" big={100} />
      <Dust f={f} /><Vig id="s3" />
    </g>
  )),
  // 4 tiga siswi serangan tak terkendali: menunduk, menangis, gelisah; guru mendekat
  shot(3, (f) => (
    <g>
      <Yard f={f} id="s4" />
      <Human x={250} y={G + 70} s={0.95} {...GIRL("#7a4a2c")} mood="sad" blink={blinkAt(f, 11)} look={[0, 12]} tear={1} armL={-40} armR={40} elbowL={-110} elbowR={-110} bob={Math.abs(Math.sin(f / 9)) * 10} />
      <Human x={520} y={G + 92} s={1.02} {...GIRL("#8a5a36")} mood="worried" blink={blinkAt(f, 13)} look={[4, 10]} armL={-128} elbowL={-140} armR={128} elbowR={-140} bob={Math.sin(f / 11) * 7} />
      <Human x={780} y={G + 70} s={0.95} {...GIRL("#6b3f24")} mood="sad" blink={blinkAt(f, 15)} look={[-4, 12]} tear={0.9} armL={-32} armR={32} elbowL={-70} elbowR={-70} bob={Math.abs(Math.sin(f / 10 + 2)) * 9} />
      <Human x={985} y={G + 40} s={0.8} facing={-1} {...TEACHER} mood={f < 58 ? "neutral" : "worried"} blink={blinkAt(f, 17)}
        look={[-10, 2]} armL={f < 58 ? -96 + Math.sin(f / 5) * 22 : -80} elbowL={-30} sweat={f < 58 ? 0 : 0.9} />
      <Dust f={f} /><Vig id="s4" />
    </g>
  )),
  // 5 menyebar 95/159: barisan siswi lelah
  shot(4, (f) => f > 82 ? (
    <g>
      <Yard f={f} id="s5b" />
      <Human x={360} y={G + 110} s={1.18} {...GIRL("#7a4a2c")} mood="sad" blink={blinkAt(f, 3)} look={[2, 12]} tear={0.95} armL={-36} armR={36} elbowL={-90} elbowR={-90} bob={Math.sin(f / 18) * 5} />
      <Human x={760} y={G + 110} s={1.18} {...GIRL("#8a5a36")} mood="worried" blink={blinkAt(f, 8)} look={[-4, 10]} armL={-104} elbowL={-125} armR={36} bob={Math.sin(f / 15 + 2) * 5} sweat={0.7} />
      <Card x={540} y={520} scale={0.92} text="95 dari 159" sub="SISWI TERKENA" big={104} />
      <Dust f={f} /><Vig id="s5b" />
    </g>
  ) : (
    <g>
      <Yard f={f} id="s5" />
      {[0, 1, 2, 3].map((i) => (
        <Human key={"b" + i} x={170 + i * 250} y={G - 6} s={0.72} {...GIRL(["#8a5a36", "#6b3f24", "#7a4a2c", "#8a5a36"][i])}
          mood={i % 2 ? "worried" : "sad"} blink={blinkAt(f, i * 3)} look={[0, 10]} tear={i % 2 ? 0 : 0.85}
          armL={-30} armR={30} elbowL={-60} elbowR={-60} bob={Math.sin(f / 20 + i * 2) * 4} />
      ))}
      {[0, 1, 2].map((i) => (
        <Human key={"f" + i} x={280 + i * 270} y={G + 96} s={0.92} {...GIRL(["#7a4a2c", "#8a5a36", "#6b3f24"][i])}
          mood={i === 1 ? "worried" : "sad"} blink={blinkAt(f, i * 5 + 2)} look={[2, 10]} tear={i === 1 ? 0 : 0.9}
          armL={-34} armR={34} elbowL={-80} elbowR={-80} bob={Math.sin(f / 18 + i * 3) * 5} />
      ))}
      <Card x={540} y={540} scale={pop(f, 44)} text="95 dari 159" sub="SISWI TERKENA" big={104} />
      <Dust f={f} /><Vig id="s5" />
    </g>
  )),
  // 6 kelas berhenti: siswi tertunduk di meja, guru berhenti di papan
  shot(5, (f) => (
    <g>
      <Classroom f={f} id="s6" />
      <Human x={250} y={G + 40} s={0.92} {...TEACHER} mood="worried" blink={blinkAt(f, 19)} look={[10, 6]} armR={70} elbowR={-90} armL={-26} sweat={0.7} />
      <Human x={600} y={G + 78} s={0.94} {...GIRL("#7a4a2c")} mood="sad" blink={blinkAt(f, 21)} look={[0, 14]} tear={0.9} armL={-44} armR={44} elbowL={-100} elbowR={-100} bob={14 + Math.sin(f / 26) * 3} />
      <Desk x={600} y={G + 96} s={1.05} />
      <Human x={900} y={G + 60} s={0.86} {...GIRL("#8a5a36")} mood="worried" blink={blinkAt(f, 23)} look={[-6, 12]} armL={-110} elbowL={-130} armR={34} bob={Math.sin(f / 16) * 5} />
      <Desk x={900} y={G + 78} s={0.95} />
      <Dust f={f} n={16} /><Vig id="s6" />
    </g>
  )),
  // 7 tutup Maret, buka Mei kambuh: papan berganti, siswi masuk lalu berhenti cemas
  shot(6, (f) => {
    const reopened = f > 78;
    const walkX = lerp(180, 430, eio(ramp(f, 70, 128)));
    return (
      <g>
        <Yard f={f} id="s7" doorOpen={reopened} />
        <Card x={540} y={520} scale={reopened ? pop(f, 80) : pop(f, 16)}
          text={reopened ? "MEI: BUKA LAGI" : "MARET: TUTUP"} big={reopened ? 82 : 92} />
        {reopened
          ? <Human x={walkX} y={G + 78} s={0.94} {...GIRL("#7a4a2c")} mood={f > 118 ? "worried" : "neutral"} blink={blinkAt(f, 25)} look={[8, 4]} walk={f < 124 ? f / 4.6 : 0} tear={f > 118 ? 0.9 : 0} />
          : <Human x={300} y={G + 78} s={0.94} facing={-1} {...GIRL("#7a4a2c")} mood="sad" blink={blinkAt(f, 25)} look={[-8, 8]} walk={f / 4.8} />}
        <Human x={800} y={G + 70} s={0.92} {...TEACHER} mood="worried" blink={blinkAt(f, 27)} look={[-8, 2]} armL={-66} elbowL={-50} sweat={0.7} />
        <Dust f={f} /><Vig id="s7" />
      </g>
    );
  }),
  // 8 57 lagi, tutup kedua: siswi pulang berjalan ke kiri searah hadap
  shot(7, (f) => (
    <g>
      <Yard f={f} id="s8" doorOpen={false} />
      {[0, 1, 2].map((i) => {
        const x = 760 - i * 190 - ramp(f, 0, 140) * 300;
        return <Human key={i} x={x} y={G + 64 + (i % 2) * 36} s={0.88 - i * 0.04} facing={-1} {...GIRL(["#8a5a36", "#7a4a2c", "#6b3f24"][i])}
          mood="sad" blink={blinkAt(f, i * 6)} look={[-6, 10]} tear={i === 1 ? 0.9 : 0} walk={f / 4.8 + i * 2.4} />;
      })}
      <Human x={950} y={G + 56} s={0.9} facing={-1} {...TEACHER} mood="worried" blink={blinkAt(f, 29)} look={[-10, 4]} armL={-60} elbowL={-40} sweat={0.8} />
      <Card x={540} y={520} scale={pop(f, 20)} text="57 SISWI LAGI" sub="TUTUP KEDUA KALI" big={92} />
      <Dust f={f} /><Vig id="s8" />
    </g>
  )),
  // 9 gejala: menangis, gelisah, nyeri, pingsan bersandar bangku (hormat)
  shot(8, (f) => (
    <g>
      <Yard f={f} id="s9" school={false} />
      <Human x={190} y={G + 72} s={0.92} {...GIRL("#7a4a2c")} mood="sad" blink={blinkAt(f, 31)} look={[0, 12]} tear={1} armL={-36} armR={36} elbowL={-90} elbowR={-90} bob={Math.abs(Math.sin(f / 10)) * 8} />
      <Human x={460} y={G + 88} s={0.98} {...GIRL("#8a5a36")} mood="worried" blink={blinkAt(f, 33)} look={[6, 6]} armL={-130} elbowL={-145} armR={130} elbowR={-145} bob={Math.sin(f / 8) * 6} sweat={0.9} />
      <Human x={720} y={G + 72} s={0.92} {...GIRL("#6b3f24")} mood="sad" blink={blinkAt(f, 35)} look={[0, 14]} armL={-48} armR={48} elbowL={-120} elbowR={-120} bob={12 + Math.sin(f / 22) * 4} />
      <Bench x={960} y={G + 92} s={0.8} />
      <Human x={960} y={G + 18} s={0.82} {...GIRL("#7a4a2c")} mood="sad" blink={0.12} look={[0, 10]} armL={-40} armR={40} elbowL={-30} elbowR={-30} bob={26} />
      <Dust f={f} /><Vig id="s9" />
    </g>
  )),
  // 10 berjam-jam, kambuh berhari-hari: jam besar + siswi lelah di bangku
  shot(9, (f) => {
    const ang = (f / 90) * Math.PI * 2;
    return (
      <g>
        <Classroom f={f} id="s10" />
        <g transform={`translate(540 560)`}>
          <circle r={190} fill="#f7ead0" stroke="#fff" strokeWidth={20} />
          <circle r={190} fill="#f7ead0" stroke={INK} strokeWidth={9} />
          {[0, 3, 6, 9].map((h) => {
            const a = (h / 12) * Math.PI * 2;
            return <circle key={h} cx={Math.sin(a) * 148} cy={-Math.cos(a) * 148} r={14} fill={INK} />;
          })}
          <path d={`M0,0 L ${Math.sin(ang / 6) * 96},${-Math.cos(ang / 6) * 96}`} stroke={INK} strokeWidth={20} strokeLinecap="round" />
          <path d={`M0,0 L ${Math.sin(ang) * 140},${-Math.cos(ang) * 140}`} stroke="#a84a38" strokeWidth={13} strokeLinecap="round" />
          <circle r={18} fill={INK} />
        </g>
        <Bench x={540} y={G + 110} s={1.15} />
        <Human x={400} y={G + 36} s={0.9} {...GIRL("#8a5a36")} mood="sad" blink={blinkAt(f, 37)} look={[0, 14]} tear={0.85} armL={-38} armR={38} elbowL={-80} elbowR={-80} bob={16 + Math.sin(f / 28) * 3} />
        <Human x={690} y={G + 36} s={0.9} {...GIRL("#7a4a2c")} mood="worried" blink={blinkAt(f, 39)} look={[4, 12]} armL={-112} elbowL={-135} armR={36} bob={Math.sin(f / 15) * 5} />
        <Dust f={f} n={16} /><Vig id="s10" />
      </g>
    );
  }),
  // 11 menyebar ke desa + sekolah lain sekitar Danau Victoria
  shot(10, (f) => (
    <g>
      <Sky id="s11" top="#3f8fd2" mid="#8fd0f2" bot="#eaf6ff" />
      <Sun x={880} y={240} />
      <Cloud x={230} y={220} s={0.9} />
      <LakeHills />
      <Ground />
      {/* perahu di danau, diam ter-anchor */}
      <g transform={`translate(300 ${G - 300})`}>
        <path d="M-110,0 L110,0 L76,44 L-76,44 Z" fill="#8a5f36" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        <path d="M0,0 L0,-130 L84,-8 Z" fill="#f7ead0" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      </g>
      <School x={250} y={G - 60} s={0.52} />
      {/* rumah desa */}
      {[620, 820].map((hx, i) => (
        <g key={hx} transform={`translate(${hx} ${G - 70})`}>
          <rect x={-105} y={-150} width={210} height={150} fill="#e8d0a8" stroke={INK} strokeWidth={7} />
          <polygon points="-135,-150 0,-262 135,-150" fill="#b98a4e" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
          <rect x={-34} y={-96} width={68} height={96} fill="#6e4a2c" stroke={INK} strokeWidth={6} />
        </g>
      ))}
      <Acacia x={980} f={f} s={0.66} />
      {/* titik sebaran muncul berurutan di kata kunci "menyebar" */}
      {[[250, 780], [620, 700], [850, 780], [450, 880], [960, 900]].map(([cx, cy], i) => (
        <g key={i} transform={`translate(${cx} ${cy}) scale(${pop(f, 30 + i * 18)})`}>
          <circle r={34} fill="#e87a2d" stroke="#fff" strokeWidth={11} />
          <circle r={34} fill="#e87a2d" stroke={INK} strokeWidth={6} />
          <circle r={11} fill="#fff" />
        </g>
      ))}
      <Human x={430} y={G + 84} s={0.9} {...GIRL("#7a4a2c")} mood="worried" blink={blinkAt(f, 41)} look={[6, 6]} armL={-90} elbowL={-110} armR={34} />
      <Human x={700} y={G + 96} s={0.94} {...TEACHER} mood="worried" blink={blinkAt(f, 43)} look={[-8, 4]} armL={-64} elbowL={-46} sweat={0.7} />
      <Dust f={f} /><Vig id="s11" />
    </g>
  )),
  // 12 ±1.000 orang, 18 bulan
  shot(11, (f) => (
    <g>
      <Yard f={f} id="s12" />
      {[0, 1, 2, 3, 4].map((i) => (
        <Human key={"b" + i} x={130 + i * 205} y={G - 2} s={0.68} {...GIRL(["#6b3f24", "#8a5a36", "#7a4a2c", "#8a5a36", "#6b3f24"][i])}
          mood={i % 2 ? "sad" : "worried"} blink={blinkAt(f, i * 3 + 1)} look={[0, 10]} tear={i % 2 ? 0.85 : 0}
          armL={-30} armR={30} elbowL={-60} elbowR={-60} bob={Math.sin(f / 21 + i * 2) * 4} />
      ))}
      {[0, 1, 2].map((i) => (
        <Human key={"f" + i} x={270 + i * 270} y={G + 100} s={0.92} {...GIRL(["#7a4a2c", "#8a5a36", "#6b3f24"][i])}
          mood="sad" blink={blinkAt(f, i * 5 + 3)} look={[0, 12]} tear={i === 1 ? 0 : 0.9}
          armL={-34} armR={34} elbowL={-84} elbowR={-84} bob={Math.sin(f / 19 + i * 3) * 5} />
      ))}
      <Card x={540} y={540} scale={pop(f, 36)} text="±1.000 ORANG" sub="±18 BULAN" big={96} />
      <Dust f={f} /><Vig id="s12" />
    </g>
  )),
  // 13 dokter memeriksa dengan hormat + sampel; tidak ada virus/racun
  shot(12, (f) => (
    <g>
      <Classroom f={f} id="s13" />
      <Bench x={720} y={G + 100} s={1.0} />
      <Human x={720} y={G + 26} s={0.92} {...GIRL("#7a4a2c")} mood="worried" blink={blinkAt(f, 45)} look={[-10, 4]} armL={-36} armR={36} elbowL={-60} elbowR={-60} bob={10} />
      <Human x={400} y={G + 88} s={1.0} {...DOCTOR} mood="neutral" blink={blinkAt(f, 47)} look={[10, 4]} armR={86} elbowR={-18} armL={-28} elbowL={-40} />
      {/* meja sampel: botol-botol kecil ter-anchor */}
      <g transform={`translate(150 ${G + 96})`}>
        <rect x={-110} y={-96} width={220} height={30} rx={9} fill="#8a5f36" stroke={INK} strokeWidth={7} />
        <path d="M-84,-66 L-84,0 M84,-66 L84,0" stroke="#6e4a2c" strokeWidth={20} strokeLinecap="round" />
        {[-64, 0, 64].map((bx, i) => (
          <g key={bx}>
            <rect x={bx - 24} y={-176} width={48} height={82} rx={12} fill={["#bfe6f7", "#ffe9a8", "#c9ecd2"][i]} stroke={INK} strokeWidth={6} />
            <rect x={bx - 14} y={-196} width={28} height={24} rx={6} fill="#8a5a28" stroke={INK} strokeWidth={5} />
          </g>
        ))}
      </g>
      <g transform={`translate(880 560) scale(${pop(f, 92)})`}>
        <circle r={86} fill="#f7ead0" stroke="#fff" strokeWidth={16} />
        <circle r={86} fill="#f7ead0" stroke={INK} strokeWidth={8} />
        <g stroke="#7d5a8a" strokeWidth={11} strokeLinecap="round">
          {[0, 60, 120, 180, 240, 300].map((a) => {
            const r = (a * Math.PI) / 180;
            return <path key={a} d={`M ${Math.cos(r) * 30},${Math.sin(r) * 30} L ${Math.cos(r) * 56},${Math.sin(r) * 56}`} />;
          })}
        </g>
        <circle r={32} fill="#9a7ab0" stroke={INK} strokeWidth={6} />
        <path d="M-58,-58 L58,58" stroke="#e84d4d" strokeWidth={20} strokeLinecap="round" />
      </g>
      <Dust f={f} n={16} /><Vig id="s13" />
    </g>
  )),
  // 14 kesimpulan psikogenik massal: dokter + guru + kartu
  shot(13, (f) => (
    <g>
      <Yard f={f} id="s14" />
      <Human x={330} y={G + 88} s={1.0} {...DOCTOR} mood="neutral" blink={blinkAt(f, 49)} look={[8, 2]} armR={104} elbowR={-30} armL={-28} />
      <Human x={740} y={G + 88} s={0.98} {...TEACHER} mood="worried" blink={blinkAt(f, 51)} look={[-10, 2]} armL={-70} elbowL={-54} sweat={0.6} />
      <Card x={540} y={560} scale={pop(f, 40)} text="PSIKOGENIK" sub="MASSAL" big={98} />
      <Dust f={f} /><Vig id="s14" />
    </g>
  )),
  // 15 stres menyebar orang ke orang: gelombang halus berurutan (serius, bukan komedi)
  shot(14, (f) => (
    <g>
      <Yard f={f} id="s15" school={false} />
      {[0, 1, 2, 3].map((i) => {
        const x = 170 + i * 250;
        const ringP = clamp01(ramp(f, 24 + i * 26, 74 + i * 26));
        return (
          <g key={i}>
            {ringP > 0 && ringP < 1 && (
              <circle cx={x} cy={G - 430} r={70 + ringP * 190} fill="none" stroke="#e87a2d" strokeWidth={10} opacity={(1 - ringP) * 0.55} />
            )}
            <Human x={x} y={G + 80} s={0.92} {...GIRL(["#7a4a2c", "#8a5a36", "#6b3f24", "#8a5a36"][i])}
              mood={f > 40 + i * 26 ? "worried" : "neutral"} blink={blinkAt(f, i * 4 + 2)} look={[6, 6]}
              armL={-32} armR={32} elbowL={-66} elbowR={-66} bob={Math.sin(f / 20 + i * 2) * 4} sweat={f > 40 + i * 26 ? 0.7 : 0} />
          </g>
        );
      })}
      <Dust f={f} /><Vig id="s15" />
    </g>
  )),
  // 16 Tanganyika baru merdeka: bendera + siswi memeluk buku, harapan besar
  shot(15, (f) => (
    <g>
      <Yard f={f} id="s16" />
      {/* tiang bendera ter-anchor, bendera berkibar halus */}
      <g transform={`translate(880 ${G - 60})`}>
        <rect x={-9} y={-760} width={18} height={760} fill="#8a8a96" stroke={INK} strokeWidth={5} />
        <g transform={`translate(9 -760)`}>
          <path d={`M0,0 Q 110,${-14 + Math.sin(f / 14) * 10} 220,${6 + Math.sin(f / 14 + 1) * 12} L 220,${146 + Math.sin(f / 14 + 1) * 12} Q 110,${126 + Math.sin(f / 14) * 10} 0,140 Z`}
            fill="#1a9e4b" stroke="#fff" strokeWidth={14} strokeLinejoin="round" />
          <path d={`M0,0 Q 110,${-14 + Math.sin(f / 14) * 10} 220,${6 + Math.sin(f / 14 + 1) * 12} L 220,${146 + Math.sin(f / 14 + 1) * 12} Q 110,${126 + Math.sin(f / 14) * 10} 0,140 Z`}
            fill="#1a9e4b" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
          <path d={`M0,96 Q 110,${82 + Math.sin(f / 14) * 10} 220,${102 + Math.sin(f / 14 + 1) * 12} L 220,${146 + Math.sin(f / 14 + 1) * 12} Q 110,${126 + Math.sin(f / 14) * 10} 0,140 Z`} fill="#2e6fd8" />
          <path d={`M0,34 Q 110,${20 + Math.sin(f / 14) * 10} 220,${40 + Math.sin(f / 14 + 1) * 12} L 220,${86 + Math.sin(f / 14 + 1) * 12} Q 110,${66 + Math.sin(f / 14) * 10} 0,80 Z`} fill="#1d1626" />
          <path d={`M0,26 Q 110,${12 + Math.sin(f / 14) * 10} 220,${32 + Math.sin(f / 14 + 1) * 12} L 220,${42 + Math.sin(f / 14 + 1) * 12} Q 110,${22 + Math.sin(f / 14) * 10} 0,36 Z M0,80 Q 110,${66 + Math.sin(f / 14) * 10} 220,${86 + Math.sin(f / 14 + 1) * 12} L 220,${96 + Math.sin(f / 14 + 1) * 12} Q 110,${76 + Math.sin(f / 14) * 10} 0,90 Z`} fill="#ffd94d" />
        </g>
      </g>
      <Human x={400} y={G + 96} s={1.04} {...GIRL("#7a4a2c")} mood="worried" blink={blinkAt(f, 53)} look={[10, -8]} armL={-52} armR={52} elbowL={-128} elbowR={-128} />
      {/* buku dipeluk di dada */}
      <g transform={`translate(400 ${G - 330}) rotate(-4)`}>
        <rect x={-86} y={-104} width={172} height={208} rx={16} fill="#a84a38" stroke="#fff" strokeWidth={16} />
        <rect x={-86} y={-104} width={172} height={208} rx={16} fill="#a84a38" stroke={INK} strokeWidth={7} />
        <rect x={-62} y={-78} width={124} height={92} rx={10} fill="#f7ead0" stroke={INK} strokeWidth={5} />
        <path d="M-44,52 L44,52 M-44,82 L44,82" stroke="#f7ead0" strokeWidth={10} strokeLinecap="round" />
      </g>
      <Human x={700} y={G + 80} s={0.92} {...TEACHER} mood="worried" blink={blinkAt(f, 55)} look={[-8, -4]} armL={-64} elbowL={-50} />
      <Dust f={f} /><Vig id="s16" />
    </g>
  )),
  // 17 penutup senja: duduk tenang di bangku bawah akasia, lelah tapi damai
  shot(16, (f) => (
    <g>
      <Yard f={f} id="s17" sunset />
      <Bench x={540} y={G + 116} s={1.2} />
      <Human x={400} y={G + 38} s={0.94} {...GIRL("#7a4a2c")} mood="sad" blink={blinkAt(f, 57)} look={[4, 8]} armL={-38} armR={38} elbowL={-70} elbowR={-70} bob={12 + Math.sin(f / 30) * 3} />
      <Human x={680} y={G + 38} s={0.94} {...TEACHER} mood="neutral" blink={blinkAt(f, 59)} look={[-6, 4]} armL={-84} elbowL={-36} armR={36} bob={8} />
      <Dust f={f} /><Vig id="s17" />
    </g>
  )),
  // 18 penutup debat (amandemen): senja, menatap penonton, kartu setuju/tidak
  shot(17, (f) => (
    <g>
      <Yard f={f} id="s18" sunset />
      <Bench x={540} y={G + 126} s={1.3} />
      <Human x={380} y={G + 48} s={1.02} {...GIRL("#7a4a2c")} mood="worried" blink={blinkAt(f, 61)} look={[0, 2]} armL={-40} armR={40} elbowL={-76} elbowR={-76} bob={10 + Math.sin(f / 28) * 3} />
      <Human x={700} y={G + 48} s={1.02} {...TEACHER} mood="neutral" blink={blinkAt(f, 63)} look={[0, 2]} armL={-88} elbowL={-40} armR={38} bob={8} />
      <Card x={540} y={540} scale={pop(f, 52)} text="SETUJU / TIDAK?" big={88} />
      <Dust f={f} /><Vig id="s18" />
    </g>
  )),
];

export const Film: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: "#8fd0f2" }}>
      <Shots f={f} shots={shots} />
      <Captions f={f} words={WORDS} chunks={CHUNKS} />
    </AbsoluteFill>
  );
};
