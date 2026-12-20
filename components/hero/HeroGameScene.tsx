"use client";

import { useEffect } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";

/*
 * Lightweight hero scene: interlocking jigsaw pieces + Bollywood Battle cards.
 * Pure CSS 3D transforms and SVG (no WebGL / three.js), so it paints with the
 * first HTML and costs almost nothing to animate.
 */

// ---------- Jigsaw geometry ----------

type Edge = -1 | 0 | 1; // -1 blank (hole), 0 flat, 1 tab
type Edges = [top: Edge, right: Edge, bottom: Edge, left: Edge];

const UNIT = 100; // one piece = 100x100 units, tabs stick out ~22 units
const PAD = 24;

function edgePath(sx: number, sy: number, dx: number, dy: number, s: Edge) {
  // Point at (u along the edge, v outward), with outward normal = (dy, -dx)
  const p = (u: number, v: number) =>
    `${(sx + dx * u + dy * v).toFixed(1)} ${(sy + dy * u - dx * v).toFixed(1)}`;
  if (s === 0) return `L ${p(UNIT, 0)}`;
  const h = 21 * s;
  return [
    `L ${p(37, 0)}`,
    `C ${p(41, 0)} ${p(31, h)} ${p(50, h)}`,
    `C ${p(69, h)} ${p(59, 0)} ${p(63, 0)}`,
    `L ${p(UNIT, 0)}`,
  ].join(" ");
}

function piecePath([top, right, bottom, left]: Edges) {
  const o = PAD;
  return [
    `M ${o} ${o}`,
    edgePath(o, o, 1, 0, top),
    edgePath(o + UNIT, o, 0, 1, right),
    edgePath(o + UNIT, o + UNIT, -1, 0, bottom),
    edgePath(o, o + UNIT, 0, -1, left),
    "Z",
  ].join(" ");
}

interface PieceSpec {
  id: string;
  edges: Edges;
  from: string;
  to: string;
  col: number;
  row: number;
}

// A 2x2 block whose inner edges interlock (tab meets blank)
const PIECES: PieceSpec[] = [
  { id: "a", edges: [1, 1, -1, -1], from: "#3B82F6", to: "#1E40AF", col: 0, row: 0 },
  { id: "b", edges: [-1, 1, 1, -1], from: "#FB923C", to: "#C2410C", col: 1, row: 0 },
  { id: "c", edges: [1, -1, -1, 1], from: "#34D399", to: "#065F46", col: 0, row: 1 },
  { id: "d", edges: [-1, -1, 1, 1], from: "#F87171", to: "#991B1B", col: 1, row: 1 },
];

const VIEW = UNIT + PAD * 2;

function JigsawPiece({
  spec,
  size,
  depth = 7,
}: {
  spec: Pick<PieceSpec, "id" | "edges" | "from" | "to">;
  size: number;
  depth?: number;
}) {
  const d = piecePath(spec.edges);
  const gid = `jp-${spec.id}`;
  return (
    <div
      className="relative"
      style={{ width: size, height: size, transformStyle: "preserve-3d" }}
    >
      {/* Thickness: a darker copy pushed back in Z */}
      <svg
        viewBox={`0 0 ${VIEW} ${VIEW}`}
        className="absolute inset-0 w-full h-full"
        style={{ transform: `translateZ(${-depth}px)` }}
        aria-hidden
      >
        <path d={d} fill={spec.to} style={{ filter: "brightness(0.55)" }} />
      </svg>
      <svg
        viewBox={`0 0 ${VIEW} ${VIEW}`}
        className="absolute inset-0 w-full h-full"
        aria-hidden
      >
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={spec.from} />
            <stop offset="100%" stopColor={spec.to} />
          </linearGradient>
          <radialGradient id={`${gid}-shine`} cx="0.3" cy="0.25" r="0.7">
            <stop offset="0%" stopColor="#fff" stopOpacity="0.45" />
            <stop offset="60%" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
        </defs>
        <path d={d} fill={`url(#${gid})`} />
        <path d={d} fill={`url(#${gid}-shine)`} />
        <path d={d} fill="none" stroke="#fff" strokeOpacity="0.35" strokeWidth="1.5" />
      </svg>
    </div>
  );
}

// ---------- Bollywood Battle cards ----------

function CardFront({ label, glyph }: { label: string; glyph: string }) {
  return (
    <div
      className="absolute inset-0 rounded-2xl p-[6px] shadow-[0_20px_40px_-12px_rgba(0,0,0,0.45)]"
      style={{
        background: "linear-gradient(145deg,#FDE68A,#D97706 55%,#FCD34D)",
        backfaceVisibility: "hidden",
      }}
    >
      <div className="relative w-full h-full rounded-xl overflow-hidden bg-[#FFFBF2] flex flex-col">
        <div className="bg-[#991B1B] text-[#FDE68A] text-[8px] md:text-[9px] font-display font-black tracking-[0.14em] uppercase text-center py-1.5 whitespace-nowrap">
          {label}
        </div>
        <div className="flex-1 flex items-center justify-center">
          <span className="font-display font-black text-5xl text-[#991B1B] leading-none">
            {glyph}
          </span>
        </div>
        <div className="flex items-center justify-center gap-1 pb-2">
          {[0, 1, 2].map((i) => (
            <span key={i} className="text-[#D97706] text-[10px]">
              ★
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function CardBack() {
  return (
    <div
      className="absolute inset-0 rounded-2xl overflow-hidden shadow-[0_20px_40px_-12px_rgba(0,0,0,0.45)] border-[3px] border-[#FCD34D]"
      style={{
        background:
          "radial-gradient(circle at 50% 40%,#DC2626 0%,#991B1B 55%,#450A0A 100%)",
        backfaceVisibility: "hidden",
        transform: "rotateY(180deg)",
      }}
    >
      {/* film-strip edges */}
      <div className="absolute inset-y-0 left-1 flex flex-col justify-around">
        {Array.from({ length: 7 }).map((_, i) => (
          <span key={i} className="w-1.5 h-2 rounded-[2px] bg-[#FDE68A]/70" />
        ))}
      </div>
      <div className="absolute inset-y-0 right-1 flex flex-col justify-around">
        {Array.from({ length: 7 }).map((_, i) => (
          <span key={i} className="w-1.5 h-2 rounded-[2px] bg-[#FDE68A]/70" />
        ))}
      </div>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4">
        <span className="text-[#FCD34D] text-lg leading-none mb-1">✦</span>
        <span className="font-display font-black text-[#FDE68A] text-[13px] leading-tight tracking-wide uppercase">
          Bollywood
          <br />
          Battle
        </span>
      </div>
    </div>
  );
}

function GameCard({
  label,
  glyph,
  flip = false,
  delay = 0,
  reduce,
}: {
  label: string;
  glyph: string;
  flip?: boolean;
  delay?: number;
  reduce: boolean;
}) {
  return (
    <motion.div
      className="relative w-[112px] h-[160px] md:w-[132px] md:h-[188px]"
      style={{ transformStyle: "preserve-3d" }}
      animate={
        flip && !reduce
          ? { rotateY: [180, 180, 360, 360, 540] }
          : { rotateY: flip ? 180 : 0 }
      }
      transition={
        flip && !reduce
          ? { duration: 8, times: [0, 0.35, 0.5, 0.85, 1], repeat: Infinity, ease: "easeInOut", delay }
          : undefined
      }
    >
      <CardFront label={label} glyph={glyph} />
      <CardBack />
    </motion.div>
  );
}

// ---------- helpers ----------

function Floating({
  children,
  amp = 10,
  duration = 5,
  delay = 0,
  reduce,
  className,
  style,
}: {
  children: React.ReactNode;
  amp?: number;
  duration?: number;
  delay?: number;
  reduce: boolean;
  className?: string;
  style?: React.ComponentProps<typeof motion.div>["style"];
}) {
  return (
    <motion.div
      className={className}
      style={{ transformStyle: "preserve-3d", ...style }}
      animate={reduce ? undefined : { y: [0, -amp, 0] }}
      transition={{ duration, repeat: Infinity, ease: "easeInOut", delay }}
    >
      {children}
    </motion.div>
  );
}

function useParallax(mx: MotionValue<number>, my: MotionValue<number>, depth: number) {
  const x = useTransform(mx, (v) => v * depth);
  const y = useTransform(my, (v) => v * depth);
  return { x, y };
}

// ---------- Scene ----------

export default function HeroGameScene() {
  const reduce = !!useReducedMotion();

  // Pointer position in [-1, 1]; springs smooth it. No React re-renders.
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const sx = useSpring(px, { stiffness: 60, damping: 18 });
  const sy = useSpring(py, { stiffness: 60, damping: 18 });

  useEffect(() => {
    if (reduce) return;
    const onMove = (e: PointerEvent) => {
      px.set((e.clientX / window.innerWidth) * 2 - 1);
      py.set((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [px, py, reduce]);

  const rotY = useTransform(sx, (v) => v * 10);
  const rotX = useTransform(sy, (v) => -v * 8);
  const near = useParallax(sx, sy, 18);
  const far = useParallax(sx, sy, -10);

  const piece = 92; // px rendered size of the 100-unit square + padding
  const cell = (piece * UNIT) / VIEW; // px distance between neighbouring pieces

  return (
    <div
      className="relative w-full h-full select-none"
      style={{ perspective: "1200px" }}
      aria-hidden
    >
      {/* soft glow + ground shadow */}
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[85%] aspect-square rounded-full bg-[radial-gradient(circle,rgba(251,191,36,0.22),transparent_65%)]" />
      <div className="absolute left-1/2 bottom-[8%] -translate-x-1/2 w-[70%] h-10 rounded-[50%] bg-black/15 blur-2xl" />

      <motion.div
        className="absolute inset-0"
        style={{ rotateX: rotX, rotateY: rotY, transformStyle: "preserve-3d" }}
      >
        {/* ---- Jigsaw cluster (back, upper-left) ---- */}
        <motion.div
          className="absolute left-[10%] top-[6%] md:left-[12%] md:top-[8%]"
          style={{ x: far.x, y: far.y, transformStyle: "preserve-3d" }}
        >
          <Floating reduce={reduce} amp={8} duration={6}>
            <div
              className="relative scale-[0.9] md:scale-[1.2] origin-top-left"
              style={{
                width: cell * 2 + (piece - cell),
                height: cell * 2 + (piece - cell),
                transform: "rotateX(22deg) rotateZ(-10deg)",
                transformStyle: "preserve-3d",
              }}
            >
              {PIECES.map((p, i) => {
                const isLoose = p.id === "d";
                return (
                  <motion.div
                    key={p.id}
                    className="absolute"
                    style={{
                      left: p.col * cell,
                      top: p.row * cell,
                      transformStyle: "preserve-3d",
                    }}
                    initial={reduce ? false : { opacity: 0, x: (p.col - 0.5) * 120, y: (p.row - 0.5) * 120, z: 60 }}
                    animate={
                      reduce
                        ? { opacity: 1 }
                        : isLoose
                          ? {
                              opacity: 1,
                              x: [0, 0, 34, 34, 0],
                              y: [0, 0, 26, 26, 0],
                              z: [0, 0, 50, 50, 0],
                              rotateZ: [0, 0, 14, 14, 0],
                            }
                          : { opacity: 1, x: 0, y: 0, z: 0 }
                    }
                    transition={
                      isLoose && !reduce
                        ? {
                            opacity: { duration: 0.6, delay: 0.2 + i * 0.12 },
                            default: {
                              duration: 6,
                              times: [0, 0.45, 0.6, 0.85, 1],
                              repeat: Infinity,
                              ease: "easeInOut",
                              delay: 1.4,
                            },
                          }
                        : { type: "spring", stiffness: 80, damping: 14, delay: 0.2 + i * 0.12 }
                    }
                  >
                    <JigsawPiece spec={p} size={piece} />
                  </motion.div>
                );
              })}
            </div>
          </Floating>
        </motion.div>

        {/* ---- Bollywood Battle card fan (front, lower-right) ---- */}
        <motion.div
          className="absolute right-[10%] bottom-[8%] md:right-[14%] md:bottom-[10%]"
          style={{ x: near.x, y: near.y, transformStyle: "preserve-3d" }}
        >
          <motion.div
            style={{ transformStyle: "preserve-3d" }}
            initial={reduce ? false : { opacity: 0, y: 60 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 70, damping: 15, delay: 0.5 }}
          >
          <Floating reduce={reduce} amp={12} duration={5.5} delay={0.4}>
            <div
              className="relative w-[230px] h-[220px] md:w-[280px] md:h-[250px]"
              style={{ transform: "rotateX(14deg) rotateY(-12deg)", transformStyle: "preserve-3d" }}
            >
              <div className="absolute left-0 top-6" style={{ transform: "rotateZ(-16deg) translateZ(0px)", transformStyle: "preserve-3d" }}>
                <GameCard label="Guess the Hook" glyph="♪" reduce={reduce} />
              </div>
              <div className="absolute left-[60px] md:left-[72px] top-0" style={{ transform: "rotateZ(-2deg) translateZ(14px)", transformStyle: "preserve-3d" }}>
                <GameCard label="Classic Trivia" glyph="?" flip delay={2} reduce={reduce} />
              </div>
              <div className="absolute left-[118px] md:left-[144px] top-8" style={{ transform: "rotateZ(13deg) translateZ(28px)", transformStyle: "preserve-3d" }}>
                <GameCard label="Dumb Charades" glyph="🎬" reduce={reduce} />
              </div>
            </div>
          </Floating>
          </motion.div>
        </motion.div>

        {/* ---- Loose accents ---- */}
        <motion.div
          className="absolute right-[10%] top-[6%] hidden sm:block"
          style={{ x: near.x, y: near.y, transformStyle: "preserve-3d" }}
        >
          <Floating reduce={reduce} amp={14} duration={7} delay={1}>
            <div style={{ transform: "rotateX(30deg) rotateZ(24deg) scale(0.55)", transformStyle: "preserve-3d" }}>
              <JigsawPiece spec={{ id: "loose-1", edges: [1, -1, 1, -1], from: "#FCD34D", to: "#B45309" }} size={piece} />
            </div>
          </Floating>
        </motion.div>

        <motion.div
          className="absolute left-[4%] bottom-[12%]"
          style={{ x: far.x, y: far.y, transformStyle: "preserve-3d" }}
        >
          <Floating reduce={reduce} amp={10} duration={6.5} delay={0.6}>
            <div style={{ transform: "rotateX(25deg) rotateZ(-30deg) scale(0.5)", transformStyle: "preserve-3d" }}>
              <JigsawPiece spec={{ id: "loose-2", edges: [-1, 1, -1, 1], from: "#93C5FD", to: "#1E40AF" }} size={piece} />
            </div>
          </Floating>
        </motion.div>
      </motion.div>
    </div>
  );
}
