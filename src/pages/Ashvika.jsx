import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AnimatePresence,
  animate,
  motion,
  useAnimationControls,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
} from "motion/react";
import { ArrowLeft, RotateCcw, Sparkles, X } from "lucide-react";

/* -------------------------------------------------------------------------- */
/*  Palette, fonts, data                                                       */
/* -------------------------------------------------------------------------- */

const NIGHT = "#120A2E";
const GOLD = "#F6C453";
const ROSE = "#FF8FC7";
const LILAC = "#C6A6FF";
const ICE = "#9ADCFF";

const fontCss = `
@import url('https://fonts.googleapis.com/css2?family=Berkshire+Swash&family=Quicksand:wght@500;600;700&display=swap');
.font-swash{font-family:'Berkshire Swash',Georgia,serif}
.font-body{font-family:'Quicksand',system-ui,sans-serif}
`;

const photos = ["/ash1.jpg", "/ash2.jpg", "/ash3.jpg", "/ash4.jpg"];

/* Tiny helper: any component can ask the page-wide sparkle canvas for a burst */
const sparkle = (x, y, n = 8) =>
  window.dispatchEvent(new CustomEvent("sparkle", { detail: { x, y, n } }));

/* -------------------------------------------------------------------------- */
/*  Sparkle trail: follows your finger / cursor everywhere                     */
/* -------------------------------------------------------------------------- */

function MagicTrail({ reduced }) {
  const ref = useRef(null);

  useEffect(() => {
    if (reduced) return;
    const canvas = ref.current;
    const ctx = canvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const colors = [GOLD, ROSE, LILAC, ICE, "#ffffff"];
    const ps = [];
    let w = 0;
    let h = 0;
    let raf = 0;
    let lx = -999;
    let ly = -999;

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const star = (x, y, r) => {
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        const rr = i % 2 ? r * 0.35 : r;
        ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
      }
      ctx.closePath();
      ctx.fill();
    };

    const step = () => {
      ctx.clearRect(0, 0, w, h);
      for (let i = ps.length - 1; i >= 0; i--) {
        const p = ps[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.03;
        p.life -= 0.017;
        if (p.life <= 0) {
          ps.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = p.life;
        ctx.fillStyle = p.color;
        star(p.x, p.y, p.size * p.life + 1);
      }
      ctx.globalAlpha = 1;
      raf = ps.length ? requestAnimationFrame(step) : 0;
    };

    const spawn = (x, y, n) => {
      const burst = n > 3;
      for (let i = 0; i < n; i++) {
        ps.push({
          x: x + (Math.random() - 0.5) * 8,
          y: y + (Math.random() - 0.5) * 8,
          vx: (Math.random() - 0.5) * (burst ? 6 : 1.2),
          vy: (Math.random() - 0.7) * (burst ? 5 : 1),
          life: 1,
          size: 2 + Math.random() * 4,
          color: colors[Math.floor(Math.random() * colors.length)],
        });
      }
      if (ps.length > 220) ps.splice(0, ps.length - 220);
      if (!raf) raf = requestAnimationFrame(step);
    };

    const onMove = (e) => {
      if (Math.hypot(e.clientX - lx, e.clientY - ly) < 10) return;
      lx = e.clientX;
      ly = e.clientY;
      spawn(lx, ly, Math.random() < 0.4 ? 2 : 1);
    };
    const onDown = (e) => spawn(e.clientX, e.clientY, 8);
    const onSpark = (e) => spawn(e.detail.x, e.detail.y, e.detail.n);

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("sparkle", onSpark);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("sparkle", onSpark);
    };
  }, [reduced]);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[45]"
    />
  );
}

/* -------------------------------------------------------------------------- */
/*  Shared bits                                                                */
/* -------------------------------------------------------------------------- */

function SectionHead({ title, color, children }) {
  return (
    <div className="mx-auto max-w-3xl px-5 text-center">
      <motion.h2
        initial={{ opacity: 0, y: 24, scale: 0.92 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true, amount: 0.6 }}
        transition={{ type: "spring", stiffness: 160, damping: 16 }}
        className="font-swash text-4xl leading-tight sm:text-6xl"
        style={{ color, textShadow: `0 0 28px ${color}66` }}
      >
        {title}
      </motion.h2>
      <p className="mt-4 text-base font-semibold text-slate-300 sm:text-lg">
        {children}
      </p>
    </div>
  );
}

const panel =
  "rounded-3xl bg-white/[0.06] p-5 ring-1 ring-white/15 backdrop-blur-sm sm:p-6";

/* -------------------------------------------------------------------------- */
/*  Hero: castle at night + a golden snitch to catch                           */
/* -------------------------------------------------------------------------- */

const stars = Array.from({ length: 26 }, (_, i) => ({
  id: i,
  left: `${(i * 37 + 9) % 100}%`,
  top: `${(i * 23 + 5) % 62}%`,
  size: 2 + (i % 3),
  delay: (i % 7) * 0.5,
}));

const candles = [
  { left: "8%", top: "16%", delay: 0 },
  { left: "24%", top: "9%", delay: 0.6 },
  { left: "40%", top: "17%", delay: 1.1 },
  { left: "58%", top: "8%", delay: 0.3 },
  { left: "74%", top: "15%", delay: 0.9 },
  { left: "90%", top: "10%", delay: 0.5 },
];

const windows = [
  [47, 62],
  [52, 74],
  [182, 48],
  [196, 66],
  [186, 82],
  [250, 78],
  [308, 60],
  [322, 76],
  [120, 82],
  [366, 90],
];

function Snitch() {
  return (
    <svg viewBox="0 0 64 40" className="h-10 w-16 overflow-visible">
      <defs>
        <radialGradient id="snitchGold" cx="35%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#FFF4B8" />
          <stop offset="60%" stopColor="#F6C453" />
          <stop offset="100%" stopColor="#B8860B" />
        </radialGradient>
      </defs>
      <g transform="rotate(-18 24 20)">
        <motion.ellipse
          cx="15"
          cy="18"
          rx="14"
          ry="5"
          fill="#fff"
          fillOpacity="0.92"
          animate={{ scaleY: [1, 0.3, 1] }}
          transition={{ duration: 0.16, repeat: Infinity }}
        />
      </g>
      <g transform="rotate(18 40 20)">
        <motion.ellipse
          cx="49"
          cy="18"
          rx="14"
          ry="5"
          fill="#fff"
          fillOpacity="0.92"
          animate={{ scaleY: [1, 0.3, 1] }}
          transition={{ duration: 0.16, repeat: Infinity, delay: 0.05 }}
        />
      </g>
      <circle cx="32" cy="22" r="9" fill="url(#snitchGold)" />
    </svg>
  );
}

function Hero({ reduced, onMagic }) {
  const stage = useRef(null);
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const [caught, setCaught] = useState(0);
  const [shown, setShown] = useState(true);
  const caughtRef = useRef(0);
  const timers = useRef([]);

  const pick = () => {
    const r = stage.current.getBoundingClientRect();
    const mx = 50;
    const top = 100;
    const bottom = Math.max(top + 80, r.height * 0.62);
    return [
      mx + Math.random() * (r.width - 2 * mx),
      top + Math.random() * (bottom - top),
    ];
  };

  const fly = (d) => {
    if (!stage.current) return;
    const [tx, ty] = pick();
    animate(x, tx, { duration: d, ease: [0.4, 0, 0.2, 1] });
    animate(y, ty, { duration: d, ease: [0.4, 0, 0.2, 1] });
  };

  useEffect(() => {
    const [sx, sy] = pick();
    x.set(sx);
    y.set(sy);
    const loop = () => {
      fly(reduced ? 0.3 : 1.1);
      timers.current[0] = setTimeout(
        loop,
        Math.max(900, 1800 - caughtRef.current * 140),
      );
    };
    timers.current[0] = setTimeout(loop, 900);
    const list = timers.current;
    return () => list.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const catchIt = (e) => {
    caughtRef.current += 1;
    setCaught((c) => c + 1);
    onMagic(5);
    sparkle(e.clientX, e.clientY, 24);
    setShown(false);
    timers.current[1] = setTimeout(() => {
      const [tx, ty] = pick();
      x.set(tx);
      y.set(ty);
      setShown(true);
    }, 700);
  };

  return (
    <section
      ref={stage}
      className="relative flex min-h-[100svh] flex-col items-center justify-center overflow-hidden px-5 pb-44 pt-28 text-center"
      style={{
        background:
          "linear-gradient(180deg,#3B1D7A 0%,#2A1458 55%,#1B0F45 100%)",
      }}
    >
      {/* stars */}
      {stars.map((s) => (
        <motion.span
          key={s.id}
          aria-hidden="true"
          className="absolute rounded-full bg-white"
          style={{ left: s.left, top: s.top, width: s.size, height: s.size }}
          animate={reduced ? { opacity: 0.6 } : { opacity: [0.2, 1, 0.2] }}
          transition={{
            duration: 3 + s.delay,
            repeat: Infinity,
            delay: s.delay,
          }}
        />
      ))}

      {/* floating candles */}
      {candles.map((c, i) => (
        <motion.span
          key={i}
          aria-hidden="true"
          className="absolute -ml-4 select-none text-2xl sm:text-3xl"
          style={{
            left: c.left,
            top: c.top,
            filter: "drop-shadow(0 0 14px rgba(255,200,80,0.9))",
          }}
          animate={reduced ? undefined : { y: [0, -12, 0] }}
          transition={{
            duration: 4 + (i % 3),
            repeat: Infinity,
            ease: "easeInOut",
            delay: c.delay,
          }}
        >
          🕯️
        </motion.span>
      ))}

      {/* castle silhouette */}
      <svg
        aria-hidden="true"
        viewBox="0 -10 400 130"
        preserveAspectRatio="xMidYMax slice"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[34%] w-full"
      >
        <g fill={NIGHT}>
          <rect x="0" y="80" width="400" height="40" />
          <rect x="40" y="50" width="30" height="70" />
          <polygon points="36,50 55,18 74,50" />
          <rect x="110" y="62" width="40" height="58" />
          <rect x="170" y="30" width="44" height="90" />
          <polygon points="164,30 192,-6 220,30" />
          <rect x="240" y="58" width="36" height="62" />
          <polygon points="236,58 258,28 280,58" />
          <rect x="300" y="44" width="34" height="76" />
          <polygon points="296,44 317,12 338,44" />
          <rect x="350" y="70" width="50" height="50" />
        </g>
        {windows.map(([wx, wy], i) => (
          <motion.rect
            key={i}
            x={wx}
            y={wy}
            width="5"
            height="8"
            rx="1"
            fill={GOLD}
            animate={reduced ? { opacity: 0.9 } : { opacity: [0.4, 1, 0.5, 1] }}
            transition={{
              duration: 3 + (i % 4),
              repeat: Infinity,
              delay: i * 0.3,
            }}
          />
        ))}
      </svg>

      {/* words */}
      <div className="relative z-10">
        <motion.h1
          initial={reduced ? false : { opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 90, damping: 14 }}
          className="font-swash text-[clamp(2.8rem,12vw,6.5rem)] leading-[1.05]"
        >
          <motion.span
            className="bg-clip-text text-transparent"
            style={{
              backgroundImage:
                "linear-gradient(110deg,#C9962B 30%,#FFF1B8 45%,#F6C453 55%,#C9962B 70%)",
              backgroundSize: "250% 100%",
            }}
            animate={
              reduced
                ? undefined
                : { backgroundPosition: ["200% 0", "-100% 0"] }
            }
            transition={{ duration: 5, repeat: Infinity, ease: "linear" }}
          >
            Ashvika&apos;s Wonderland
          </motion.span>{" "}
          <motion.span
            className="inline-block"
            animate={reduced ? undefined : { rotate: [-8, 8, -8] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          >
            🦄
          </motion.span>
        </motion.h1>

        <motion.p
          initial={reduced ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.6 }}
          className="mx-auto mt-5 max-w-xl text-lg font-bold text-purple-100 sm:text-xl"
        >
          Magic. Dreams. Adventures. A little bit of sparkle!
        </motion.p>
        <motion.p
          initial={reduced ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.9, duration: 0.6 }}
          className="mt-2 text-base font-semibold text-purple-200/80"
        >
          Welcome to your very own magical kingdom!
        </motion.p>

        <motion.div
          initial={reduced ? false : { opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 1.2 }}
          className="mx-auto mt-8 inline-flex items-center gap-2 rounded-full bg-black/30 px-5 py-2.5 text-sm font-bold text-[#F6C453] ring-1 ring-[#F6C453]/40 backdrop-blur"
          aria-live="polite"
        >
          <Sparkles size={16} />
          {caught === 0
            ? "Catch the golden snitch!"
            : caught < 3
              ? `Snitches caught: ${caught}`
              : `Snitches caught: ${caught}. Amazing Seeker!`}
        </motion.div>
      </div>

      {/* the golden snitch */}
      <motion.button
        type="button"
        aria-label="Catch the golden snitch"
        onClick={catchIt}
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse" && Math.random() < 0.55) fly(0.45);
        }}
        animate={{ scale: shown ? 1 : 0, opacity: shown ? 1 : 0 }}
        transition={{ duration: 0.25 }}
        style={{ x, y, pointerEvents: shown ? "auto" : "none" }}
        className="absolute left-0 top-0 z-20 -ml-10 -mt-8 flex h-16 w-20 items-center justify-center outline-none focus-visible:ring-4 focus-visible:ring-white/70"
      >
        <span className="drop-shadow-[0_0_14px_rgba(246,196,83,0.95)]">
          <Snitch />
        </span>
      </motion.button>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  Magical portraits                                                          */
/* -------------------------------------------------------------------------- */

function Portraits({ reduced }) {
  const [open, setOpen] = useState(null);

  useEffect(() => {
    if (open === null) return;
    const onKey = (e) => e.key === "Escape" && setOpen(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <section className="relative z-10 px-4 py-20 sm:py-28">
      <SectionHead title="My magical memories 📸" color={GOLD}>
        The portraits on this wall are alive. Tap one to see it bigger.
      </SectionHead>

      <div className="mx-auto mt-16 grid max-w-5xl grid-cols-2 gap-x-5 gap-y-16 md:grid-cols-4">
        {photos.map((p, i) => (
          <motion.div
            key={p}
            className="relative"
            style={{ transformOrigin: "50% -2rem" }}
            initial={reduced ? false : { opacity: 0, y: -50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{
              type: "spring",
              stiffness: 90,
              damping: 10,
              delay: i * 0.12,
            }}
          >
            <motion.div
              animate={reduced ? undefined : { rotate: [-1.8, 1.8, -1.8] }}
              transition={{
                duration: 5 + i * 0.7,
                repeat: Infinity,
                ease: "easeInOut",
                delay: i * 0.4,
              }}
              style={{ transformOrigin: "50% -2rem" }}
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 100 32"
                preserveAspectRatio="none"
                className="absolute -top-8 left-0 h-8 w-full"
              >
                <polyline
                  points="18,32 50,0 82,32"
                  fill="none"
                  stroke={GOLD}
                  strokeOpacity="0.8"
                  strokeWidth="1.5"
                  vectorEffect="non-scaling-stroke"
                />
              </svg>
              <motion.button
                type="button"
                aria-label={`Open magical memory ${i + 1}`}
                onClick={(e) => {
                  sparkle(e.clientX, e.clientY, 14);
                  setOpen(i);
                }}
                whileHover={reduced ? undefined : { scale: 1.05 }}
                whileTap={{ scale: 0.97 }}
                className="block w-full rounded-xl p-2 shadow-[0_20px_50px_-15px_rgba(0,0,0,0.8)] outline-none focus-visible:ring-4 focus-visible:ring-white/80"
                style={{
                  background:
                    "linear-gradient(135deg,#8A5A12,#F6C453 30%,#FFF2B3 50%,#F6C453 70%,#8A5A12)",
                }}
              >
                <span className="block aspect-[3/4] overflow-hidden rounded-md bg-purple-950">
                  <motion.img
                    src={p}
                    alt={`Ashvika memory ${i + 1}`}
                    loading="lazy"
                    draggable={false}
                    className="h-full w-full object-cover"
                    animate={reduced ? undefined : { scale: [1, 1.05, 1] }}
                    transition={{
                      duration: 6 + i,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                  />
                </span>
              </motion.button>
            </motion.div>
          </motion.div>
        ))}
      </div>

      <AnimatePresence>
        {open !== null && (
          <motion.div
            key="lightbox"
            role="dialog"
            aria-label="Photo viewer"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(null)}
          >
            <motion.img
              src={photos[open]}
              alt={`Ashvika memory ${open + 1}`}
              initial={{ scale: 0.7, rotate: 5, opacity: 0 }}
              animate={{ scale: 1, rotate: 0, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ type: "spring", stiffness: 240, damping: 20 }}
              className="max-h-[85svh] max-w-full rounded-2xl border-[10px] border-[#F6C453] object-contain"
            />
            <button
              type="button"
              onClick={() => setOpen(null)}
              aria-label="Close photo"
              className="absolute right-4 top-[max(1rem,env(safe-area-inset-top))] flex h-12 w-12 items-center justify-center rounded-full bg-white/15 ring-1 ring-white/30"
            >
              <X size={22} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  Harry Potter magic                                                         */
/* -------------------------------------------------------------------------- */

const spells = [
  { id: "lumos", name: "Lumos", emoji: "✨", color: "#FFE9A0" },
  { id: "leviosa", name: "Wingardium Leviosa", emoji: "🪶", color: ICE },
  { id: "patronus", name: "Expecto Patronum", emoji: "🦌", color: "#DDF3FF" },
];

const floaters = ["📚", "🪶", "🕯️", "🔮"];

function SpellStage({ reduced, onMagic }) {
  const stage = useRef(null);
  const objs = useAnimationControls();
  const wand = useAnimationControls();
  const timers = useRef([]);
  const [spell, setSpell] = useState("lumos");
  const [casts, setCasts] = useState([]);
  const [label, setLabel] = useState(null);

  useEffect(() => {
    const list = timers.current;
    return () => list.forEach(clearTimeout);
  }, []);

  const cast = (e) => {
    const r = stage.current.getBoundingClientRect();
    const px = e.clientX - r.left;
    const py = e.clientY - r.top;
    const s = spells.find((x) => x.id === spell);
    const id = Date.now() + Math.random();
    setCasts((c) => [
      ...c.slice(-4),
      { id, type: spell, x: px, y: py, w: r.width },
    ]);
    setLabel({ id, text: s.name, color: s.color });
    onMagic(2);
    sparkle(e.clientX, e.clientY, 14);
    if (!reduced)
      wand.start({ rotate: [0, -25, 12, 0], transition: { duration: 0.45 } });
    if (spell === "leviosa") {
      objs.start((i) => ({
        y: [0, -90, -70, 0],
        rotate: [0, 14, -14, 0],
        transition: { duration: 2.4, delay: i * 0.12, ease: "easeInOut" },
      }));
    }
    timers.current.push(
      setTimeout(() => setCasts((c) => c.filter((x) => x.id !== id)), 2800),
      setTimeout(() => setLabel((l) => (l && l.id === id ? null : l)), 1600),
    );
  };

  return (
    <div className="mx-auto mt-10 w-full max-w-3xl px-4">
      <div
        className="mb-4 flex flex-wrap justify-center gap-2"
        role="group"
        aria-label="Choose a spell"
      >
        {spells.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => setSpell(s.id)}
            aria-pressed={spell === s.id}
            className="min-h-11 rounded-full px-4 text-sm font-bold transition active:scale-95 sm:text-base"
            style={{
              background: spell === s.id ? s.color : "rgba(255,255,255,0.08)",
              color: spell === s.id ? "#1B0F45" : "#fff",
              boxShadow:
                spell === s.id
                  ? `0 0 20px ${s.color}88`
                  : "inset 0 0 0 1px rgba(255,255,255,0.18)",
            }}
          >
            {s.emoji} {s.name}
          </button>
        ))}
      </div>

      <div
        ref={stage}
        onPointerDown={cast}
        className="relative h-[300px] cursor-crosshair touch-manipulation select-none overflow-hidden rounded-3xl ring-1 ring-white/20 sm:h-[360px]"
        style={{
          background:
            "radial-gradient(ellipse at 50% 110%,rgba(246,196,83,0.25),transparent 60%), linear-gradient(180deg,#1B0F45,#2A1458 60%,#120A2E)",
        }}
      >
        {/* hanging candles */}
        {[10, 30, 50, 70, 90].map((l, i) => (
          <motion.span
            key={l}
            aria-hidden="true"
            className="pointer-events-none absolute -ml-3 text-xl"
            style={{
              left: `${l}%`,
              top: `${6 + (i % 2) * 6}%`,
              filter: "drop-shadow(0 0 10px rgba(255,200,80,0.9))",
            }}
            animate={reduced ? undefined : { y: [0, -6, 0] }}
            transition={{
              duration: 3 + i * 0.4,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            🕯️
          </motion.span>
        ))}

        <p className="pointer-events-none absolute inset-x-0 top-[34%] px-6 text-center text-sm font-bold text-purple-200/80 sm:text-base">
          Tap the stage to cast a spell
        </p>

        {/* things that can float */}
        <div className="pointer-events-none absolute inset-x-0 bottom-14 flex justify-around px-6">
          {floaters.map((f, i) => (
            <motion.span
              key={f}
              custom={i}
              animate={objs}
              className="block text-4xl sm:text-5xl"
            >
              {f}
            </motion.span>
          ))}
        </div>

        {/* wand */}
        <motion.span
          aria-hidden="true"
          animate={wand}
          className="pointer-events-none absolute bottom-2 left-1/2 -ml-6 block text-5xl"
        >
          🪄
        </motion.span>

        {/* spell effects */}
        {casts.map((c) => (
          <span key={c.id} className="pointer-events-none">
            {c.type === "lumos" && (
              <motion.span
                className="absolute block rounded-full"
                style={{
                  left: c.x - 100,
                  top: c.y - 100,
                  width: 200,
                  height: 200,
                  background:
                    "radial-gradient(circle,rgba(255,240,170,0.95),rgba(255,200,80,0.35) 45%,transparent 70%)",
                }}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: [0, 1.5, 1.2], opacity: [0, 1, 0] }}
                transition={{ duration: 2.4 }}
              />
            )}
            {c.type === "leviosa" && (
              <motion.span
                className="absolute block rounded-full border-4"
                style={{
                  left: c.x - 40,
                  top: c.y - 40,
                  width: 80,
                  height: 80,
                  borderColor: ICE,
                }}
                initial={{ scale: 0, opacity: 1 }}
                animate={{ scale: 3, opacity: 0 }}
                transition={{ duration: 1.2 }}
              />
            )}
            {c.type === "patronus" && (
              <>
                <motion.span
                  className="absolute block text-6xl"
                  style={{
                    left: 0,
                    top: c.y - 34,
                    filter:
                      "grayscale(1) brightness(2.4) drop-shadow(0 0 16px #bfe9ff)",
                  }}
                  initial={{ x: -90, opacity: 0 }}
                  animate={{ x: [-90, c.w + 90], opacity: [0, 1, 1, 0] }}
                  transition={{ duration: 2.2, ease: "easeInOut" }}
                >
                  🦌
                </motion.span>
                <motion.span
                  className="absolute block text-6xl"
                  style={{
                    left: 0,
                    top: c.y - 34,
                    filter: "grayscale(1) brightness(2.4) blur(6px)",
                  }}
                  initial={{ x: -90, opacity: 0 }}
                  animate={{ x: [-90, c.w + 90], opacity: [0, 0.6, 0.6, 0] }}
                  transition={{ duration: 2.2, delay: 0.15, ease: "easeInOut" }}
                >
                  🦌
                </motion.span>
              </>
            )}
          </span>
        ))}

        <AnimatePresence>
          {label && (
            <motion.p
              key={label.id}
              className="font-swash pointer-events-none absolute inset-x-0 top-4 px-4 text-center text-2xl sm:text-3xl"
              style={{
                color: label.color,
                textShadow: `0 0 18px ${label.color}`,
              }}
              initial={{ opacity: 0, y: 10, scale: 0.8 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10 }}
            >
              {label.text}!
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

const houses = [
  {
    name: "Gryffindor",
    emoji: "🦁",
    color: "#C8242B",
    ink: "#fff",
    text: "Brave and bold!",
  },
  {
    name: "Hufflepuff",
    emoji: "🦡",
    color: "#F6C453",
    ink: "#2A1458",
    text: "Kind and loyal!",
  },
  {
    name: "Ravenclaw",
    emoji: "🦅",
    color: "#3F6BE0",
    ink: "#fff",
    text: "Clever and curious!",
  },
  {
    name: "Slytherin",
    emoji: "🐍",
    color: "#2FBF71",
    ink: "#0A2A18",
    text: "Smart and ambitious!",
  },
];

const mouthA = "M64 108 Q82 116 100 106";
const mouthB = "M64 108 Q82 132 100 106";

function SortingHat({ reduced, onMagic }) {
  const hat = useAnimationControls();
  const btn = useRef(null);
  const timer = useRef(null);
  const [phase, setPhase] = useState("idle");
  const [house, setHouse] = useState(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  const sort = () => {
    if (phase === "thinking") return;
    setPhase("thinking");
    setHouse(null);
    if (!reduced)
      hat.start({
        rotate: [0, -8, 8, -6, 6, 0],
        y: [0, -6, 0],
        transition: { duration: 1.2 },
      });
    timer.current = setTimeout(() => {
      setHouse(houses[Math.floor(Math.random() * houses.length)]);
      setPhase("done");
      onMagic(3);
      if (btn.current) {
        const r = btn.current.getBoundingClientRect();
        sparkle(r.left + r.width / 2, r.top + r.height / 3, 20);
      }
    }, 1300);
  };

  return (
    <div className={`${panel} flex flex-col items-center text-center`}>
      <h3 className="font-swash text-2xl text-[#F6C453] sm:text-3xl">
        The sorting hat
      </h3>
      <motion.button
        ref={btn}
        type="button"
        onClick={sort}
        animate={hat}
        whileTap={{ scale: 0.94 }}
        aria-label="Tap the hat to find your house"
        className="mt-3 w-44 outline-none focus-visible:ring-4 focus-visible:ring-white/70 sm:w-52"
      >
        <svg viewBox="0 0 160 150" className="w-full overflow-visible">
          <ellipse cx="80" cy="130" rx="72" ry="14" fill="#4A2E1B" />
          <path
            d="M25 126 C40 82 60 62 92 14 C98 6 110 10 106 22 C98 42 114 74 136 126 Z"
            fill="#7A5230"
          />
          <path
            d="M44 100 Q80 90 120 102"
            fill="none"
            stroke="#5A3A20"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M36 118 Q80 108 128 120"
            fill="none"
            stroke="#5A3A20"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <circle cx="68" cy="90" r="4" fill="#2A1458" />
          <circle cx="96" cy="90" r="4" fill="#2A1458" />
          <motion.path
            d={mouthA}
            fill="none"
            stroke="#2A1458"
            strokeWidth="4"
            strokeLinecap="round"
            animate={{
              d:
                phase === "thinking" && !reduced
                  ? [mouthA, mouthB, mouthA]
                  : mouthA,
            }}
            transition={
              phase === "thinking"
                ? { duration: 0.4, repeat: Infinity }
                : { duration: 0.2 }
            }
          />
        </svg>
      </motion.button>

      <div
        className="mt-4 flex min-h-[120px] w-full items-center justify-center"
        aria-live="polite"
      >
        <AnimatePresence mode="wait">
          {phase === "idle" && (
            <motion.p
              key="idle"
              exit={{ opacity: 0 }}
              className="text-base font-bold text-slate-300"
            >
              Tap the hat to hear which house it picks!
            </motion.p>
          )}
          {phase === "thinking" && (
            <motion.p
              key="thinking"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="font-swash text-3xl text-[#C6A6FF]"
            >
              Hmm…
            </motion.p>
          )}
          {phase === "done" && house && (
            <motion.div
              key={house.name}
              initial={{ scale: 0.5, opacity: 0, rotate: -6 }}
              animate={{ scale: 1, opacity: 1, rotate: 0 }}
              exit={{ opacity: 0 }}
              transition={{ type: "spring", stiffness: 260, damping: 14 }}
              className="w-full rounded-2xl px-4 py-4"
              style={{
                background: house.color,
                color: house.ink,
                boxShadow: `0 0 36px ${house.color}88`,
              }}
            >
              <p className="text-4xl">{house.emoji}</p>
              <p className="font-swash text-3xl">{house.name}!</p>
              <p className="text-sm font-bold">{house.text}</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      {phase === "done" && (
        <button
          type="button"
          onClick={sort}
          className="mt-3 flex min-h-11 items-center gap-2 rounded-full bg-white/10 px-5 text-sm font-bold ring-1 ring-white/20"
        >
          <RotateCcw size={16} /> Sort again
        </button>
      )}
    </div>
  );
}

function OwlPost({ reduced, onMagic }) {
  const [step, setStep] = useState(0); // 0 perch, 1 delivered, 2 opened

  const send = (e) => {
    setStep(1);
    sparkle(e.clientX, e.clientY, 10);
  };
  const open = (e) => {
    setStep(2);
    onMagic(3);
    sparkle(e.clientX, e.clientY, 22);
  };

  return (
    <div className={`${panel} flex flex-col items-center text-center`}>
      <h3 className="font-swash text-2xl text-[#F6C453] sm:text-3xl">
        Owl post
      </h3>

      <div
        className="mt-3 flex min-h-[260px] w-full flex-col items-center justify-center"
        aria-live="polite"
      >
        <AnimatePresence mode="wait">
          {step === 0 && (
            <motion.div
              key="perch"
              exit={{ opacity: 0, y: -20 }}
              className="flex flex-col items-center"
            >
              <motion.span
                className="block text-7xl"
                animate={reduced ? undefined : { rotate: [-6, 6, -6] }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              >
                🦉
              </motion.span>
              <span className="mt-1 block h-2 w-40 rounded-full bg-[#5A3A20]" />
              <p className="mt-4 text-base font-bold text-slate-300">
                An owl has a message for you.
              </p>
              <button
                type="button"
                onClick={send}
                className="mt-4 min-h-12 rounded-full px-8 text-base font-bold text-[#1B0F45] transition active:scale-95"
                style={{ background: GOLD }}
              >
                Send the owl 🦉
              </button>
            </motion.div>
          )}

          {step === 1 && (
            <motion.div
              key="flying"
              exit={{ opacity: 0 }}
              className="flex flex-col items-center"
            >
              <motion.span
                className="block text-7xl"
                initial={{ x: 240, y: -50, opacity: 0 }}
                animate={{ x: 0, y: 0, opacity: 1 }}
                transition={{ type: "spring", stiffness: 70, damping: 12 }}
              >
                🦉
              </motion.span>
              <motion.button
                type="button"
                onClick={open}
                aria-label="Open the letter"
                initial={{ y: -40, opacity: 0, scale: 0.5 }}
                animate={{ y: 0, opacity: 1, scale: 1 }}
                transition={{
                  delay: 0.7,
                  type: "spring",
                  stiffness: 200,
                  damping: 12,
                }}
                whileTap={{ scale: 0.9 }}
                className="mt-2 text-7xl outline-none focus-visible:ring-4 focus-visible:ring-white/70"
              >
                <motion.span
                  className="block"
                  animate={reduced ? undefined : { scale: [1, 1.1, 1] }}
                  transition={{ duration: 1.4, repeat: Infinity }}
                >
                  ✉️
                </motion.span>
              </motion.button>
              <p className="mt-2 text-sm font-bold text-[#F6C453]">
                Tap the letter to open it
              </p>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="letter"
              initial={{ scaleY: 0, y: 40, opacity: 0 }}
              animate={{ scaleY: 1, y: 0, opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ type: "spring", stiffness: 140, damping: 16 }}
              style={{
                transformOrigin: "50% 0%",
                background: "linear-gradient(160deg,#F7E7BC,#E8D09A)",
              }}
              className="w-full rounded-2xl px-5 py-6 text-left text-[#4A2E1B] shadow-xl"
            >
              <p className="font-swash text-2xl">Dear Ashvika,</p>
              <p className="mt-2 text-base font-bold leading-relaxed">
                A little owl flew all the way here to tell you something: you
                are brave, kind and full of magic. Never stop dreaming, and
                never stop sparkling!
              </p>
              <p className="font-swash mt-3 text-lg">
                With love, your biggest fans ✦
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      {step > 0 && (
        <button
          type="button"
          onClick={() => setStep(0)}
          className="mt-3 flex min-h-11 items-center gap-2 rounded-full bg-white/10 px-5 text-sm font-bold ring-1 ring-white/20"
        >
          <RotateCcw size={16} /> Send again
        </button>
      )}
    </div>
  );
}

function WizardSection({ reduced, onMagic }) {
  return (
    <section className="relative z-10 overflow-hidden py-20 sm:py-28">
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at 50% 0%,rgba(246,196,83,0.18),transparent 55%), radial-gradient(ellipse at 90% 60%,rgba(198,166,255,0.18),transparent 55%)",
        }}
      />
      <div className="relative">
        <SectionHead title="Harry Potter magic ⚡🪄" color={GOLD}>
          Wands out! Pick a spell, then tap the stage to cast it.
        </SectionHead>
        <SpellStage reduced={reduced} onMagic={onMagic} />
        <div className="mx-auto mt-10 grid max-w-4xl gap-5 px-4 md:grid-cols-2">
          <SortingHat reduced={reduced} onMagic={onMagic} />
          <OwlPost reduced={reduced} onMagic={onMagic} />
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  Ice skating kingdom: draw a path, watch her glide                          */
/* -------------------------------------------------------------------------- */

function IceRink({ reduced, onMagic }) {
  const rink = useRef(null);
  const skater = useAnimationControls();
  const pts = useRef([]);
  const drawing = useRef(false);
  const running = useRef(false);
  const [path, setPath] = useState("");
  const [fade, setFade] = useState(false);

  const pos = (e) => {
    const r = rink.current.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  const down = (e) => {
    if (running.current) return;
    drawing.current = true;
    setFade(false);
    const p = pos(e);
    pts.current = [p];
    setPath(`M${p.x} ${p.y}`);
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const move = (e) => {
    if (!drawing.current) return;
    const p = pos(e);
    const last = pts.current[pts.current.length - 1];
    if (Math.hypot(p.x - last.x, p.y - last.y) < 7) return;
    pts.current.push(p);
    setPath((prev) => `${prev} L${p.x} ${p.y}`);
  };

  const up = async () => {
    if (!drawing.current) return;
    drawing.current = false;
    const all = pts.current;
    if (all.length < 5) {
      setPath("");
      return;
    }
    running.current = true;
    const stepSize = Math.max(1, Math.floor(all.length / 36));
    const sample = all.filter((_, i) => i % stepSize === 0);
    sample.push(all[all.length - 1]);
    let len = 0;
    for (let i = 1; i < sample.length; i++) {
      len += Math.hypot(
        sample[i].x - sample[i - 1].x,
        sample[i].y - sample[i - 1].y,
      );
    }
    const duration = reduced ? 0.4 : Math.min(5, Math.max(1.4, len / 220));
    onMagic(2);
    skater.set({ x: sample[0].x, y: sample[0].y, opacity: 1 });
    await skater.start({
      x: sample.map((p) => p.x),
      y: sample.map((p) => p.y),
      transition: { duration, ease: "linear" },
    });
    running.current = false;
    setFade(true);
  };

  return (
    <section className="relative z-10 px-4 py-20 sm:py-28">
      <SectionHead title="Ice skating kingdom ⛸️" color={ICE}>
        Glide, sparkle and dance on the ice! Draw a path and watch her skate it.
      </SectionHead>

      <div
        ref={rink}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        className="relative mx-auto mt-10 h-[300px] w-full max-w-3xl cursor-crosshair select-none overflow-hidden rounded-[2.5rem] border-4 border-[#BFE4FA] shadow-[0_30px_70px_-30px_rgba(0,0,0,0.9)] sm:h-[360px]"
        style={{
          touchAction: "none",
          background: "linear-gradient(160deg,#F6FBFF,#D6ECFB 60%,#BCDDF5)",
        }}
      >
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-40"
          preserveAspectRatio="none"
          viewBox="0 0 300 200"
        >
          <path
            d="M10 150 Q80 90 150 140 T290 70"
            fill="none"
            stroke="#8FC1E6"
            strokeWidth="0.8"
          />
          <path
            d="M20 40 Q110 90 190 30 T290 120"
            fill="none"
            stroke="#8FC1E6"
            strokeWidth="0.8"
          />
          <path
            d="M0 110 Q70 170 160 100 T300 160"
            fill="none"
            stroke="#8FC1E6"
            strokeWidth="0.8"
          />
        </svg>

        {!path && (
          <p className="pointer-events-none absolute inset-0 flex items-center justify-center px-8 text-center text-base font-bold text-slate-500 sm:text-lg">
            Draw a path with your finger
          </p>
        )}

        <svg className="pointer-events-none absolute inset-0 h-full w-full">
          <motion.path
            d={path}
            fill="none"
            stroke="#5AA9E0"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
            animate={{ opacity: fade ? 0 : 0.85 }}
            transition={{ duration: fade ? 1.4 : 0 }}
            style={{ filter: "drop-shadow(0 0 6px rgba(90,169,224,0.8))" }}
          />
        </svg>

        <motion.span
          aria-hidden="true"
          animate={skater}
          initial={{ x: -100, y: -100, opacity: 0 }}
          onUpdate={(l) => {
            if (
              running.current &&
              rink.current &&
              typeof l.x === "number" &&
              Math.random() < 0.3
            ) {
              const r = rink.current.getBoundingClientRect();
              sparkle(r.left + l.x, r.top + l.y + 8, 1);
            }
          }}
          className="pointer-events-none absolute left-0 top-0 -ml-5 -mt-6 block text-4xl"
        >
          ⛸️
        </motion.span>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  Unicorn kingdom                                                            */
/* -------------------------------------------------------------------------- */

const rainbow = [
  "#FF6B8B",
  "#FF9F5A",
  "#FFD84D",
  "#6FD98B",
  "#5FC8FF",
  "#7C8CFF",
  "#B77CFF",
];

function UnicornKingdom({ reduced, onMagic }) {
  const [on, setOn] = useState(false);
  const jump = useAnimationControls();

  const toggle = () => {
    const next = !on;
    setOn(next);
    if (next) onMagic(3);
  };

  const hop = (e) => {
    sparkle(e.clientX, e.clientY, 16);
    onMagic(1);
    if (!reduced)
      jump.start({
        y: [0, -70, 0],
        rotate: [0, -10, 8, 0],
        transition: { duration: 0.7 },
      });
  };

  return (
    <section className="relative z-10 px-4 py-20 sm:py-28">
      <SectionHead title="Unicorn kingdom 🦄" color={ROSE}>
        Where rainbows never end and magic is everywhere!
      </SectionHead>

      <div
        className="relative mx-auto mt-10 h-[300px] w-full max-w-3xl overflow-hidden rounded-[2.5rem] shadow-[0_30px_70px_-30px_rgba(0,0,0,0.9)] sm:h-[380px]"
        style={{
          background: "linear-gradient(180deg,#FFD6EC,#E6D4FF 55%,#CDEBFF)",
        }}
      >
        {["☁️|6%|14%", "☁️|78%|10%", "☁️|42%|4%"].map((c, i) => {
          const [e, l, t] = c.split("|");
          return (
            <motion.span
              key={i}
              aria-hidden="true"
              className="absolute text-5xl opacity-90 sm:text-6xl"
              style={{ left: l, top: t }}
              animate={reduced ? undefined : { x: [0, 18, 0] }}
              transition={{
                duration: 7 + i * 2,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              {e}
            </motion.span>
          );
        })}

        <svg
          viewBox="0 0 300 175"
          className="absolute inset-x-0 bottom-0 h-[88%] w-full"
          aria-hidden="true"
        >
          {rainbow.map((c, i) => {
            const r = 128 - i * 10;
            return (
              <motion.path
                key={c}
                d={`M ${150 - r} 165 A ${r} ${r} 0 0 1 ${150 + r} 165`}
                fill="none"
                stroke={c}
                strokeWidth="9"
                strokeLinecap="round"
                initial={false}
                animate={{ pathLength: on ? 1 : 0, opacity: on ? 1 : 0 }}
                transition={{ duration: 0.9, delay: on ? i * 0.12 : 0 }}
              />
            );
          })}
        </svg>

        <motion.div
          className="absolute bottom-3 left-1/2 -ml-8"
          animate={on && !reduced ? { x: [-90, 90, -90] } : { x: 0 }}
          transition={
            on
              ? { duration: 8, repeat: Infinity, ease: "easeInOut" }
              : { duration: 0.6 }
          }
        >
          <motion.button
            type="button"
            onClick={hop}
            animate={jump}
            aria-label="Tap the unicorn to make it jump"
            className="block text-6xl outline-none focus-visible:ring-4 focus-visible:ring-purple-500/60 sm:text-7xl"
          >
            🦄
          </motion.button>
        </motion.div>
      </div>

      <div className="mt-6 flex flex-col items-center gap-2">
        <button
          type="button"
          onClick={toggle}
          className="min-h-12 rounded-full px-8 text-base font-bold text-[#2A1458] transition active:scale-95"
          style={{ background: ROSE }}
        >
          {on ? "Hide the rainbow" : "Make a rainbow 🌈"}
        </button>
        <p className="text-sm font-semibold text-slate-400">
          Tap the unicorn to make it jump
        </p>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  Frozen wonderland                                                          */
/* -------------------------------------------------------------------------- */

function Flake({ x, y, s, rot }) {
  return (
    <motion.svg
      viewBox="-50 -50 100 100"
      className="pointer-events-none absolute"
      style={{ left: x - s / 2, top: y - s / 2, width: s, height: s }}
      initial={{ scale: 0, rotate: rot - 60, opacity: 0 }}
      animate={{ scale: 1, rotate: rot, opacity: 0.95 }}
      exit={{ scale: 1.8, opacity: 0 }}
      transition={{ type: "spring", stiffness: 140, damping: 12 }}
    >
      <g stroke="#fff" strokeWidth="4" strokeLinecap="round" fill="none">
        {[0, 60, 120, 180, 240, 300].map((a) => (
          <g key={a} transform={`rotate(${a})`}>
            <path d="M0 0 L0 -42" />
            <path d="M0 -20 L-10 -30 M0 -20 L10 -30" />
            <path d="M0 -32 L-6 -38 M0 -32 L6 -38" />
          </g>
        ))}
      </g>
    </motion.svg>
  );
}

const snowfall = Array.from({ length: 28 }, (_, i) => ({
  left: `${(i * 37 + 5) % 100}%`,
  size: 3 + (i % 4) * 2,
  duration: 5 + (i % 5),
  delay: (i % 9) * 0.6,
}));

const pipLines = [
  "Hi Ashvika! I'm Pip!",
  "Brrr… I love warm hugs from far away!",
  "Want to build a snow fort?",
  "You sparkle more than the snow!",
];

function FrozenWonder({ onMagic }) {
  const reduced = useReducedMotion();
  const stage = useRef(null);
  const last = useRef({ x: -999, y: -999 });
  const counter = useRef(0);
  const pip = useAnimationControls();
  const [flakes, setFlakes] = useState([]);
  const [line, setLine] = useState(-1);

  const add = (e) => {
    const r = stage.current.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    const id = counter.current++;
    last.current = { x, y };
    setFlakes((f) => [
      ...f.slice(-34),
      { id, x, y, s: 28 + Math.random() * 36, rot: Math.random() * 60 },
    ]);
    if (id % 6 === 0) onMagic(1);
  };

  const move = (e) => {
    const r = stage.current.getBoundingClientRect();
    const dx = e.clientX - r.left - last.current.x;
    const dy = e.clientY - r.top - last.current.y;
    if (Math.hypot(dx, dy) > 36) add(e);
  };

  const hello = (e) => {
    setLine((n) => (n + 1) % pipLines.length);
    onMagic(2);
    sparkle(e.clientX, e.clientY, 18);
    if (!reduced)
      pip.start({
        y: [0, -35, 0],
        rotate: [0, -8, 8, 0],
        transition: { duration: 0.7 },
      });
  };

  const letGo = () => {
    setFlakes([]);
    setLine(-1);
    const r = stage.current.getBoundingClientRect();
    sparkle(r.left + r.width / 2, r.top + r.height / 2, 30);
  };

  return (
    <section className="relative z-10 px-4 py-20 sm:py-28">
      <SectionHead title="Frozen wonderland ❄️" color="#7CC4F5">
        Let it go! Tap the snowman to say hello.
      </SectionHead>

      <div
        ref={stage}
        onPointerDown={add}
        onPointerMove={move}
        className="relative mx-auto mt-10 h-[420px] w-full max-w-3xl cursor-crosshair select-none overflow-hidden rounded-[2.5rem] ring-1 ring-white/25 sm:h-[480px]"
        style={{
          touchAction: "pan-y",
          background: "linear-gradient(180deg,#0B2A55,#1B5FA8 60%,#9ADCFF)",
        }}
      >
        {/* ice castle and snow hills */}
        <svg
          aria-hidden="true"
          viewBox="0 0 400 220"
          preserveAspectRatio="xMidYMax slice"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[65%] w-full"
        >
          <g fill="#CDEFFF" stroke="#fff" strokeWidth="2" opacity="0.85">
            <path d="M140 180V100l15-45 15 45v80z" />
            <path d="M230 180V100l15-45 15 45v80z" />
            <path d="M175 180V70l25-65 25 65v110z" />
            <path d="M165 180v-55h70v55z" />
          </g>
          <path d="M188 180v-25q12-22 24 0v25z" fill="#1B5FA8" />
          <path d="M0 175Q90 135 200 180T400 165V220H0z" fill="#E8F7FF" />
          <path d="M0 200Q130 170 260 205T400 195V220H0z" fill="#fff" />
        </svg>

        {/* falling snow */}
        {!reduced &&
          snowfall.map((s, i) => (
            <motion.span
              key={i}
              aria-hidden="true"
              className="pointer-events-none absolute rounded-full bg-white"
              style={{ left: s.left, width: s.size, height: s.size }}
              initial={{ top: "-5%" }}
              animate={{ top: "105%" }}
              transition={{
                duration: s.duration,
                delay: s.delay,
                repeat: Infinity,
                ease: "linear",
              }}
            />
          ))}

        {/* Pip the snowman */}
        <motion.button
          type="button"
          onClick={hello}
          animate={pip}
          aria-label="Say hello to Pip the snowman"
          className="absolute bottom-4 left-[12%] w-32 outline-none focus-visible:ring-4 focus-visible:ring-white sm:w-40"
        >
          <svg viewBox="0 0 120 150" className="w-full overflow-visible">
            <g fill="#fff" stroke="#9CCBEA" strokeWidth="2">
              <circle cx="60" cy="108" r="40" />
              <circle cx="60" cy="52" r="30" />
            </g>
            <path
              d="M24 96L6 82M96 96l18-14"
              stroke="#8B5E3C"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <circle cx="6" cy="82" r="8" fill="#FF8FC7" />
            <circle cx="114" cy="82" r="8" fill="#FF8FC7" />
            <path d="M31 40Q34 8 60 10t29 30z" fill="#2BB5A8" />
            <rect x="28" y="35" width="64" height="9" rx="4" fill="#1C8C82" />
            <circle cx="60" cy="10" r="8" fill="#FFE9A0" />
            <circle cx="49" cy="55" r="4" fill="#1B0F45" />
            <circle cx="71" cy="55" r="4" fill="#1B0F45" />
            <circle cx="60" cy="63" r="5" fill="#4C5BD4" />
            <path
              d="M49 71q11 8 22 0"
              fill="none"
              stroke="#1B0F45"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <path
              d="M37 77q23 12 46 0v10q-23 12-46 0zM72 86l12 28-12 4-9-27z"
              fill="#8E5BE8"
            />
          </svg>
        </motion.button>

        {/* waddling penguin */}
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-5 right-[14%] text-6xl"
          animate={
            reduced ? undefined : { x: [0, -40, 0], rotate: [-8, 8, -8] }
          }
          transition={{
            x: { duration: 8, repeat: Infinity },
            rotate: { duration: 1, repeat: Infinity },
          }}
        >
          🐧
        </motion.span>

        <p
          aria-live="polite"
          className="pointer-events-none absolute inset-x-4 top-5 mx-auto w-fit rounded-full bg-white px-5 py-2 text-center text-sm font-bold text-[#0B2A55] sm:text-base"
        >
          {line < 0 ? "Swipe to make snowflakes ❄️" : pipLines[line]}
        </p>

        <AnimatePresence>
          {flakes.map((f) => (
            <Flake key={f.id} {...f} />
          ))}
        </AnimatePresence>
      </div>

      <div className="mt-6 flex justify-center">
        <button
          type="button"
          onClick={letGo}
          className="min-h-12 rounded-full bg-white px-8 text-base font-bold text-[#0B2A55] transition active:scale-95"
        >
          Let it go ❄️
        </button>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  Dora's adventure map                                                       */
/* -------------------------------------------------------------------------- */

const stops = [
  { emoji: "🎒", name: "Backpack", x: 12, y: 56 },
  { emoji: "🌉", name: "Bridge", x: 33, y: 26 },
  { emoji: "🌴", name: "Jungle", x: 55, y: 54 },
  { emoji: "⛰️", name: "Mountain", x: 75, y: 22 },
  { emoji: "💎", name: "Treasure", x: 88, y: 52 },
];

const pctY = (y) => `${(y / 75) * 100}%`;

function DoraMap({ reduced, onMagic }) {
  const [at, setAt] = useState(0);
  const done = at === stops.length - 1;

  const go = (i, e) => {
    if (i !== at + 1) return;
    setAt(i);
    onMagic(2);
    sparkle(e.clientX, e.clientY, i === stops.length - 1 ? 32 : 8);
  };

  return (
    <section className="relative z-10 px-4 py-20 sm:py-28">
      <SectionHead title="Dora's adventure 🗺️" color="#FF9F5A">
        Grab your backpack. An adventure awaits! Tap each glowing stop to
        travel.
      </SectionHead>

      <div
        className="relative mx-auto mt-10 aspect-[4/3] w-full max-w-2xl overflow-hidden rounded-3xl border-[10px] border-[#C9A25E] shadow-[0_30px_70px_-30px_rgba(0,0,0,0.9)]"
        style={{
          background:
            "radial-gradient(ellipse at 50% 50%,#F8E9C3,#EBD49B 70%,#D9BC7C)",
        }}
      >
        <span
          aria-hidden="true"
          className="absolute right-3 top-2 text-3xl opacity-70"
        >
          🧭
        </span>

        <svg
          viewBox="0 0 100 75"
          className="pointer-events-none absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          {stops.slice(1).map((s, k) => {
            const i = k + 1;
            const prev = stops[i - 1];
            return (
              <line
                key={`ghost-${i}`}
                x1={prev.x}
                y1={prev.y}
                x2={s.x}
                y2={s.y}
                stroke="#6B3E1B"
                strokeOpacity="0.2"
                strokeWidth="0.9"
                strokeDasharray="2 2"
              />
            );
          })}
          {stops.slice(1, at + 1).map((s, k) => {
            const i = k + 1;
            const prev = stops[i - 1];
            return (
              <motion.line
                key={`path-${i}`}
                x1={prev.x}
                y1={prev.y}
                initial={{ x2: prev.x, y2: prev.y }}
                animate={{ x2: s.x, y2: s.y }}
                transition={{ duration: reduced ? 0.01 : 0.7 }}
                stroke="#C8242B"
                strokeWidth="1.1"
                strokeDasharray="2 2"
                strokeLinecap="round"
              />
            );
          })}
        </svg>

        {stops.map((s, i) => {
          const isNext = i === at + 1;
          const visited = i <= at;
          return (
            <button
              key={s.name}
              type="button"
              disabled={!isNext}
              onClick={(e) => go(i, e)}
              aria-label={`${s.name}${isNext ? ", tap to travel here" : visited ? ", visited" : ""}`}
              className="absolute -ml-8 -mt-8 flex h-16 w-16 flex-col items-center justify-center rounded-full outline-none focus-visible:ring-4 focus-visible:ring-[#6B3E1B]"
              style={{
                left: `${s.x}%`,
                top: pctY(s.y),
                opacity: visited || isNext ? 1 : 0.5,
              }}
            >
              {isNext && (
                <motion.span
                  aria-hidden="true"
                  className="absolute inset-1 rounded-full border-4 border-[#C8242B]"
                  animate={{ scale: [1, 1.25, 1], opacity: [1, 0.3, 1] }}
                  transition={{ duration: 1.2, repeat: Infinity }}
                />
              )}
              <span className="text-3xl leading-none sm:text-4xl">
                {s.emoji}
              </span>
              <span className="mt-0.5 text-[10px] font-bold leading-none text-[#6B3E1B] sm:text-xs">
                {s.name}
              </span>
            </button>
          );
        })}

        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute z-10 -ml-4 -mt-11 block text-3xl sm:text-4xl"
          initial={false}
          animate={{ left: `${stops[at].x}%`, top: pctY(stops[at].y) }}
          transition={{ duration: reduced ? 0.01 : 0.7, ease: "easeInOut" }}
        >
          <motion.span
            className="block"
            animate={reduced ? undefined : { y: [0, -6, 0] }}
            transition={{ duration: 0.8, repeat: Infinity }}
          >
            👧
          </motion.span>
        </motion.span>
      </div>

      <div
        className="mt-6 flex flex-col items-center gap-3 text-center"
        aria-live="polite"
      >
        {done ? (
          <>
            <motion.p
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 240, damping: 12 }}
              className="font-swash text-3xl text-[#FF9F5A]"
            >
              You found the treasure! 🎉
            </motion.p>
            <button
              type="button"
              onClick={() => setAt(0)}
              className="flex min-h-11 items-center gap-2 rounded-full bg-white/10 px-5 text-sm font-bold ring-1 ring-white/20"
            >
              <RotateCcw size={16} /> Play again
            </button>
          </>
        ) : (
          <p className="text-sm font-semibold text-slate-400">
            Stop {at + 1} of {stops.length}
          </p>
        )}
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  Page                                                                       */
/* -------------------------------------------------------------------------- */

function Ashvika() {
  const navigate = useNavigate();
  const shouldReduce = useReducedMotion();
  const reduced = Boolean(shouldReduce);
  const [magic, setMagic] = useState(0);
  const addMagic = (n) => setMagic((m) => m + n);

  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });

  return (
    <div
      className="font-body relative min-h-[100svh] overflow-x-clip text-white selection:bg-[#F6C453] selection:text-black"
      style={{ background: NIGHT }}
    >
      <style>{fontCss}</style>
      <MagicTrail reduced={reduced} />

      <motion.div
        aria-hidden="true"
        style={{
          scaleX: progress,
          background: `linear-gradient(90deg,${ROSE},${GOLD},${ICE})`,
        }}
        className="fixed inset-x-0 top-0 z-50 h-1 origin-left"
      />

      <header className="pointer-events-none fixed inset-x-0 top-0 z-40 flex items-center justify-between px-4 pt-[max(0.9rem,env(safe-area-inset-top))] sm:px-6">
        <button
          type="button"
          onClick={() => navigate("/")}
          className="pointer-events-auto flex min-h-11 items-center gap-2 rounded-full bg-black/50 px-4 text-sm font-bold ring-1 ring-white/15 backdrop-blur-md transition active:scale-95"
        >
          <ArrowLeft size={18} /> Home
        </button>
        <div
          aria-live="polite"
          className="flex min-h-11 items-center gap-2 rounded-full bg-black/50 px-4 text-sm font-bold ring-1 ring-[#F6C453]/50 backdrop-blur-md"
          style={{ color: GOLD }}
        >
          <Sparkles size={16} />
          <motion.span
            key={magic}
            initial={{ scale: 1.5 }}
            animate={{ scale: 1 }}
            className="inline-block min-w-[1ch] text-center"
          >
            {magic}
          </motion.span>
          <span className="hidden sm:inline">magic points</span>
        </div>
      </header>

      <main>
        <Hero reduced={reduced} onMagic={addMagic} />
        <Portraits reduced={reduced} />
        <WizardSection reduced={reduced} onMagic={addMagic} />
        <IceRink reduced={reduced} onMagic={addMagic} />
        <UnicornKingdom reduced={reduced} onMagic={addMagic} />
        <FrozenWonder onMagic={addMagic} />
        <DoraMap reduced={reduced} onMagic={addMagic} />
      </main>

      <footer className="relative z-10 px-5 pb-[max(3rem,env(safe-area-inset-bottom))] pt-16 text-center">
        <motion.p
          initial={{ opacity: 0, scale: 0.85 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ type: "spring", stiffness: 140, damping: 14 }}
          className="font-swash text-4xl sm:text-6xl"
          style={{ color: GOLD, textShadow: `0 0 30px ${GOLD}66` }}
        >
          Keep sparkling, Ashvika!
        </motion.p>
        <p className="mt-3 text-base font-semibold text-slate-300">
          You collected {magic} magic points today.
        </p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() =>
              window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" })
            }
            className="min-h-12 w-full rounded-full px-8 text-base font-bold text-[#1B0F45] sm:w-auto"
            style={{ background: GOLD }}
          >
            Back to the top
          </button>
          <button
            type="button"
            onClick={() => navigate("/")}
            className="min-h-12 w-full rounded-full bg-white/10 px-8 text-base font-bold ring-1 ring-white/20 sm:w-auto"
          >
            Back home
          </button>
        </div>
      </footer>
    </div>
  );
}

export default Ashvika;
