import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { ArrowUpRight, Heart, MapPin, Snowflake } from "lucide-react";

/* -------------------------------------------------------------------------- */
/*  Fonts (move the @import into index.html if you prefer)                     */
/* -------------------------------------------------------------------------- */

const fontCss = `
@import url('https://fonts.googleapis.com/css2?family=Bagel+Fat+One&family=Quicksand:wght@500;600;700&display=swap');
.font-display{font-family:'Bagel Fat One','Arial Rounded MT Bold',system-ui,sans-serif;letter-spacing:-0.01em}
.font-body{font-family:'Quicksand',system-ui,sans-serif}
`;

/* -------------------------------------------------------------------------- */
/*  Content                                                                    */
/* -------------------------------------------------------------------------- */

const worlds = [
  {
    id: "aayush",
    name: "Aayush",
    path: "/aayush",
    image: "/aay1.jpg",
    role: "The little legend",
    line: "Football, superheroes and endless adventures.",
    cta: "Kick off",
    wash: "#2F6BFF",
    ink: "#FFD23F",
    stickers: [
      { emoji: "⚽", style: { top: "12%", right: "9%" }, depth: 1.2, delay: 0 },
      {
        emoji: "⚡",
        style: { top: "34%", left: "7%" },
        depth: 0.7,
        delay: 0.8,
      },
      {
        emoji: "🦸",
        style: { top: "46%", right: "12%" },
        depth: 1.6,
        delay: 1.4,
      },
    ],
  },
  {
    id: "ashvika",
    name: "Ashvika",
    path: "/ashvika",
    image: "/ash5.jpg",
    role: "The little dreamer",
    line: "Magic, unicorns and a world of wonder.",
    cta: "Cast a spell",
    wash: "#9B6BFF",
    ink: "#FF9ED2",
    stickers: [
      {
        emoji: "🦄",
        style: { top: "12%", right: "9%" },
        depth: 1.2,
        delay: 0.3,
      },
      { emoji: "✨", style: { top: "34%", left: "7%" }, depth: 0.7, delay: 1 },
      {
        emoji: "🪄",
        style: { top: "46%", right: "12%" },
        depth: 1.6,
        delay: 1.6,
      },
    ],
  },
];

const marqueeItems = [
  "Goals ⚽",
  "Spells 🪄",
  "Snow angels ❄️",
  "Capes ⚡",
  "Unicorns 🦄",
  "Hot chocolate ☕",
  "Snowmen ⛄",
  "Rainbows 🌈",
];

/* -------------------------------------------------------------------------- */
/*  Hooks                                                                      */
/* -------------------------------------------------------------------------- */

function useMediaQuery(query) {
  const [matches, setMatches] = useState(
    () => typeof window !== "undefined" && window.matchMedia(query).matches,
  );
  useEffect(() => {
    const mq = window.matchMedia(query);
    const update = () => setMatches(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, [query]);
  return matches;
}

/* -------------------------------------------------------------------------- */
/*  Snow that reacts to your cursor / finger                                   */
/* -------------------------------------------------------------------------- */

function SnowField({ reduced }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const pointer = { x: -9999, y: -9999, active: false };
    let w = 0;
    let h = 0;
    let raf = 0;
    let flakes = [];

    const build = (count) => {
      flakes = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 1 + Math.random() * 2.4,
        vy: 0.3 + Math.random() * 0.7,
        drift: Math.random() * Math.PI * 2,
        px: 0,
        py: 0,
      }));
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "#ffffff";
      for (const f of flakes) {
        ctx.globalAlpha = 0.35 + f.r * 0.18;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    const step = () => {
      for (const f of flakes) {
        f.drift += 0.012;
        if (pointer.active) {
          const dx = f.x - pointer.x;
          const dy = f.y - pointer.y;
          const d = Math.hypot(dx, dy);
          if (d < 130 && d > 0.1) {
            const k = (1 - d / 130) * 1.6;
            f.px += (dx / d) * k;
            f.py += (dy / d) * k;
          }
        }
        f.x += Math.sin(f.drift) * 0.35 + f.px;
        f.y += f.vy + f.py;
        f.px *= 0.93;
        f.py *= 0.93;
        if (f.y > h + 6) {
          f.y = -6;
          f.x = Math.random() * w;
        }
        if (f.x > w + 6) f.x = -6;
        else if (f.x < -6) f.x = w + 6;
      }
      draw();
      raf = requestAnimationFrame(step);
    };

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const want = w < 640 ? 55 : 110;
      if (flakes.length !== want) build(want);
      if (reduced) draw();
    };

    const move = (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    };
    const leave = () => {
      pointer.active = false;
    };
    const up = (e) => {
      if (e.pointerType !== "mouse") leave();
    };
    const onVisibility = () => {
      if (reduced) return;
      if (document.hidden) cancelAnimationFrame(raf);
      else raf = requestAnimationFrame(step);
    };

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", move, { passive: true });
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", leave);
    document.addEventListener("mouseleave", leave);
    document.addEventListener("visibilitychange", onVisibility);
    if (!reduced) raf = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", leave);
      document.removeEventListener("mouseleave", leave);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [reduced]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-20"
    />
  );
}

/* -------------------------------------------------------------------------- */
/*  Headline: letters rise into place                                          */
/* -------------------------------------------------------------------------- */

function SplitLine({ text, delay = 0, reduced, className = "" }) {
  const words = text.split(" ");
  return (
    <span className={`block ${className}`} aria-hidden="true">
      {words.map((word, wi) => (
        <span key={wi}>
          <span className="-my-[0.1em] inline-block overflow-hidden px-[0.03em] py-[0.1em] align-bottom">
            {[...word].map((ch, ci) => (
              <motion.span
                key={ci}
                className="inline-block"
                initial={reduced ? false : { y: "115%", rotate: 8 }}
                animate={{ y: 0, rotate: 0 }}
                transition={{
                  type: "spring",
                  stiffness: 120,
                  damping: 15,
                  delay: delay + (wi * 4 + ci) * 0.03,
                }}
              >
                {ch}
              </motion.span>
            ))}
          </span>
          {wi < words.length - 1 ? " " : null}
        </span>
      ))}
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/*  Floating emoji stickers that drift with the pointer                        */
/* -------------------------------------------------------------------------- */

function Sticker({ emoji, style, depth, delay, sx, sy, reduced }) {
  const x = useTransform(sx, (v) => v * depth * 38);
  const y = useTransform(sy, (v) => v * depth * 38);
  return (
    <motion.span
      aria-hidden="true"
      style={{ ...style, x, y }}
      className="absolute select-none text-4xl drop-shadow-[0_8px_14px_rgba(0,0,0,0.35)] sm:text-5xl"
    >
      <motion.span
        className="block"
        animate={reduced ? undefined : { y: [0, -10, 0], rotate: [-6, 6, -6] }}
        transition={{
          duration: 4 + delay,
          repeat: Infinity,
          ease: "easeInOut",
          delay,
        }}
      >
        {emoji}
      </motion.span>
    </motion.span>
  );
}

/* -------------------------------------------------------------------------- */
/*  One world = one card                                                       */
/* -------------------------------------------------------------------------- */

function WorldCard({
  world,
  index,
  isDesktop,
  active,
  setActive,
  onEnter,
  reduced,
}) {
  const ref = useRef(null);
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const sx = useSpring(px, { stiffness: 120, damping: 18 });
  const sy = useSpring(py, { stiffness: 120, damping: 18 });

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const imgY = useTransform(
    scrollYProgress,
    [0, 1],
    reduced ? ["0%", "0%"] : ["-6%", "6%"],
  );

  const isActive = active === world.id;
  const dimmed = Boolean(active) && !isActive;

  const handleMove = (e) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    el.style.setProperty("--mx", `${x}px`);
    el.style.setProperty("--my", `${y}px`);
    px.set(x / r.width - 0.5);
    py.set(y / r.height - 0.5);
  };

  return (
    <motion.button
      ref={ref}
      type="button"
      aria-label={`Enter ${world.name}'s world`}
      onClick={(e) => onEnter(world, e)}
      onPointerMove={handleMove}
      onPointerEnter={(e) => {
        if (isDesktop && e.pointerType === "mouse") setActive(world.id);
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === "mouse") {
          setActive(null);
          px.set(0);
          py.set(0);
        }
      }}
      onFocus={() => isDesktop && setActive(world.id)}
      onBlur={() => setActive(null)}
      initial={reduced ? false : { opacity: 0, y: 60 }}
      whileInView={{
        opacity: 1,
        y: 0,
        transition: {
          duration: 0.8,
          delay: index * 0.15,
          ease: [0.22, 1, 0.36, 1],
        },
      }}
      viewport={{ once: true, amount: 0.15 }}
      animate={
        isDesktop ? { flexGrow: isActive ? 1.8 : dimmed ? 0.85 : 1 } : undefined
      }
      style={isDesktop ? { flexGrow: 1, flexBasis: 0 } : undefined}
      whileTap={{ scale: 0.985 }}
      className="group relative isolate block h-[72svh] max-h-[640px] min-h-[460px] min-w-0 w-full cursor-pointer overflow-hidden rounded-[2rem] text-left shadow-[0_30px_80px_-30px_rgba(0,0,0,0.7)] outline-none ring-1 ring-white/10 focus-visible:ring-4 focus-visible:ring-white/80 lg:h-[min(78vh,720px)] lg:max-h-none"
    >
      {/* Photo with scroll parallax */}
      <motion.span className="absolute inset-[-7%] block" style={{ y: imgY }}>
        <motion.img
          src={world.image}
          alt={`${world.name}`}
          loading="eager"
          decoding="async"
          draggable={false}
          animate={{ scale: isActive ? 1.08 : 1 }}
          transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
          className="h-full w-full object-cover object-[50%_25%]"
        />
      </motion.span>

      {/* Colour wash + readability scrim */}
      <span
        className="absolute inset-0 block"
        style={{
          background: `linear-gradient(to top, #0E1633 8%, ${world.wash}55 38%, transparent 68%)`,
        }}
      />

      {/* Cursor spotlight (hover devices only) */}
      <span
        className="pointer-events-none absolute inset-0 block opacity-0 transition-opacity duration-300 [@media(hover:hover)]:group-hover:opacity-100"
        style={{
          background:
            "radial-gradient(340px circle at var(--mx, 50%) var(--my, 50%), rgba(255,255,255,0.22), transparent 60%)",
        }}
      />

      {/* Stickers */}
      <span className="pointer-events-none absolute inset-0 block">
        {world.stickers.map((s) => (
          <Sticker key={s.emoji} {...s} sx={sx} sy={sy} reduced={reduced} />
        ))}
      </span>

      {/* Role chip */}
      <span
        className="absolute left-5 top-5 block rounded-full bg-black/35 px-4 py-2 text-xs font-bold backdrop-blur-md sm:left-7 sm:top-7 sm:text-sm"
        style={{ color: world.ink }}
      >
        {world.role}
      </span>

      {/* Text + call to action */}
      <span className="absolute inset-x-0 bottom-0 block p-6 sm:p-9">
        <span className="font-display block text-[clamp(3rem,14vw,4.5rem)] leading-none text-white lg:text-6xl xl:text-7xl">
          {world.name}
          <span style={{ color: world.ink }}>.</span>
        </span>
        <span className="font-body mt-3 block max-w-xs text-base font-semibold leading-snug text-white/85">
          {world.line}
        </span>

        <span
          className="font-body mt-6 inline-flex min-h-12 items-center gap-3 rounded-full py-2 pl-6 pr-2 text-base font-bold text-[#0E1633] transition-transform duration-300 group-hover:translate-x-1"
          style={{ background: world.ink }}
        >
          {world.cta}
          <motion.span
            animate={{ rotate: isActive ? 45 : 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 16 }}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0E1633] text-white"
          >
            <ArrowUpRight size={20} />
          </motion.span>
        </span>
      </span>
    </motion.button>
  );
}

/* -------------------------------------------------------------------------- */
/*  Marquee                                                                    */
/* -------------------------------------------------------------------------- */

function Marquee({ reduced }) {
  const row = [...marqueeItems, ...marqueeItems];
  return (
    <div className="relative z-10 overflow-hidden py-10" aria-hidden="true">
      <div className="-mx-8 -rotate-2 border-y border-white/10 bg-white/[0.05] py-4 backdrop-blur-sm">
        <motion.div
          className="font-display flex w-max gap-10 whitespace-nowrap text-2xl text-white/80 sm:text-4xl"
          animate={reduced ? undefined : { x: ["0%", "-50%"] }}
          transition={{ duration: 32, ease: "linear", repeat: Infinity }}
        >
          {row.map((t, i) => (
            <span key={i} className="shrink-0">
              {t}
            </span>
          ))}
        </motion.div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Page                                                                       */
/* -------------------------------------------------------------------------- */

function Home() {
  const navigate = useNavigate();
  const reduced = useReducedMotion();
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const canHover = useMediaQuery("(hover: hover)");

  const [active, setActive] = useState(null);
  const [wipe, setWipe] = useState(null);
  const [hugs, setHugs] = useState(0);
  const [bursts, setBursts] = useState([]);
  const timers = useRef([]);

  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });

  useEffect(() => {
    const list = timers.current;
    return () => list.forEach(clearTimeout);
  }, []);

  /* Circular colour wipe from the tap point, then navigate */
  const handleEnter = (world, e) => {
    if (wipe) return;
    if (reduced) {
      navigate(world.path);
      return;
    }
    let x = e.clientX;
    let y = e.clientY;
    if (!x && !y) {
      const r = e.currentTarget.getBoundingClientRect();
      x = r.left + r.width / 2;
      y = r.top + r.height / 2;
    }
    const radius = Math.hypot(window.innerWidth, window.innerHeight);
    setWipe({ x, y, radius, color: world.wash, name: world.name });
    timers.current.push(setTimeout(() => navigate(world.path), 850));
  };

  const sendHug = () => {
    setHugs((n) => n + 1);
    if (reduced) return;
    const id = Date.now() + Math.random();
    const items = Array.from({ length: 8 }, (_, i) => ({
      i,
      angle: (Math.PI * 2 * i) / 8 + Math.random() * 0.4,
      dist: 55 + Math.random() * 55,
    }));
    setBursts((b) => [...b, { id, items }]);
    timers.current.push(
      setTimeout(() => setBursts((b) => b.filter((x) => x.id !== id)), 1000),
    );
  };

  return (
    <main className="font-body relative min-h-[100svh] overflow-x-clip bg-[#0E1633] text-white selection:bg-pink-300 selection:text-slate-950">
      <style>{fontCss}</style>

      {/* Scroll progress */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX: progress }}
        className="fixed inset-x-0 top-0 z-40 h-1 origin-left bg-gradient-to-r from-[#2F6BFF] via-[#9B6BFF] to-[#FF9ED2]"
      />

      {/* Atmosphere */}
      <div
        className="pointer-events-none fixed inset-0 overflow-hidden"
        aria-hidden="true"
      >
        <motion.div
          animate={
            reduced
              ? undefined
              : {
                  x: [0, 70, -40, 0],
                  y: [0, -30, 25, 0],
                  scale: [1, 1.2, 0.95, 1],
                }
          }
          transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -top-40 left-[15%] h-72 w-72 rounded-full bg-[#2F6BFF]/25 blur-[90px] sm:h-[460px] sm:w-[460px] sm:blur-[130px]"
        />
        <motion.div
          animate={
            reduced ? undefined : { x: [0, -60, 30, 0], scale: [1, 1.25, 1] }
          }
          transition={{ duration: 26, repeat: Infinity, ease: "easeInOut" }}
          className="absolute right-[-10%] top-1/3 h-72 w-72 rounded-full bg-[#9B6BFF]/25 blur-[100px] sm:h-[420px] sm:w-[420px] sm:blur-[140px]"
        />
      </div>

      <SnowField reduced={Boolean(reduced)} />

      {/* Wipe transition */}
      <AnimatePresence>
        {wipe && (
          <motion.div
            key="wipe"
            className="fixed inset-0 z-[60] flex items-center justify-center px-6 text-center"
            style={{ background: wipe.color }}
            initial={{ clipPath: `circle(0px at ${wipe.x}px ${wipe.y}px)` }}
            animate={{
              clipPath: `circle(${wipe.radius}px at ${wipe.x}px ${wipe.y}px)`,
            }}
            transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
          >
            <motion.span
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.4 }}
              className="font-display text-4xl text-white sm:text-6xl"
            >
              Entering {wipe.name}&apos;s world
            </motion.span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Navbar */}
      <nav className="relative z-30 mx-auto flex max-w-7xl items-center justify-between gap-3 px-5 pb-2 pt-[max(1.25rem,env(safe-area-inset-top))] sm:px-8 sm:pt-7 md:px-12">
        <motion.div
          initial={reduced ? false : { opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex items-center gap-3"
        >
          <motion.div
            whileTap={{ rotate: 180, scale: 0.9 }}
            transition={{ type: "spring", stiffness: 200, damping: 12 }}
            className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/15 bg-white/10 backdrop-blur"
          >
            <Snowflake className="h-5 w-5 text-cyan-200" />
          </motion.div>
          <div className="leading-tight">
            <p className="font-display text-lg">Our little world</p>
            <p className="hidden text-xs font-semibold text-slate-400 sm:block">
              Made with love
            </p>
          </div>
        </motion.div>

        <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3.5 py-2 text-xs font-semibold text-slate-300 backdrop-blur sm:px-4 sm:text-sm">
          <MapPin size={14} className="text-cyan-200" />
          <span className="sm:hidden">Canada</span>
          <span className="hidden sm:inline">Somewhere in Canada</span>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative z-10 mx-auto flex max-w-5xl flex-col items-center px-5 pb-10 pt-12 text-center sm:pt-16 md:pt-24 md:pb-16">
        <h1
          aria-label="Two little worlds. One big adventure."
          className="font-display text-[clamp(2.3rem,10vw,6.5rem)] leading-[1.04] text-white"
        >
          <SplitLine text="Two little worlds." reduced={reduced} />
          <SplitLine
            text="One big adventure."
            delay={0.45}
            reduced={reduced}
            className="text-[#CDB8FF]"
          />
        </h1>

        <motion.p
          initial={reduced ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.3, duration: 0.7 }}
          className="mt-6 max-w-md text-base font-semibold leading-relaxed text-slate-300 sm:mt-8 sm:text-lg"
        >
          Somewhere between snowy mountains and magical dreams, two
          extraordinary little people have their own universe.
        </motion.p>

        <motion.div
          initial={reduced ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.8 }}
          className="mt-8 flex items-center gap-2 rounded-full bg-white/[0.07] px-4 py-2 text-sm font-semibold text-cyan-100"
        >
          <motion.span
            animate={reduced ? undefined : { rotate: 360 }}
            transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
            className="flex"
          >
            <Snowflake size={15} />
          </motion.span>
          {canHover
            ? "Move your cursor through the snow"
            : "Drag a finger through the snow"}
        </motion.div>

        <p className="mt-10 text-base font-bold text-white sm:mt-14 sm:text-lg">
          Pick a world to step into
        </p>
      </section>

      {/* World cards: stacked on mobile, expanding panels on desktop */}
      <section className="relative z-10 mx-auto flex max-w-6xl flex-col gap-5 px-4 sm:px-6 lg:flex-row lg:gap-5">
        {worlds.map((world, index) => (
          <WorldCard
            key={world.id}
            world={world}
            index={index}
            isDesktop={isDesktop}
            active={active}
            setActive={setActive}
            onEnter={handleEnter}
            reduced={Boolean(reduced)}
          />
        ))}
      </section>

      <Marquee reduced={Boolean(reduced)} />

      {/* Footer: a snow drift with a tappable heart */}
      <footer className="relative z-10 mt-6 rounded-t-[2.5rem] bg-[#EAF4FF] px-6 pb-[max(2.5rem,env(safe-area-inset-bottom))] pt-12 text-center text-slate-700 sm:rounded-t-[4rem]">
        <div className="relative mx-auto mb-5 flex h-20 w-20 items-center justify-center">
          {bursts.map((b) =>
            b.items.map((p) => (
              <motion.span
                key={`${b.id}-${p.i}`}
                aria-hidden="true"
                className="pointer-events-none absolute text-pink-400"
                initial={{ x: 0, y: 0, opacity: 1, scale: 0.5 }}
                animate={{
                  x: Math.cos(p.angle) * p.dist,
                  y: Math.sin(p.angle) * p.dist - 20,
                  opacity: 0,
                  scale: 1.2,
                }}
                transition={{ duration: 0.9, ease: "easeOut" }}
              >
                <Heart size={16} className="fill-pink-400" />
              </motion.span>
            )),
          )}
          <motion.button
            type="button"
            onClick={sendHug}
            whileTap={{ scale: 0.8 }}
            whileHover={reduced ? undefined : { scale: 1.1 }}
            aria-label="Send a hug"
            className="relative flex h-16 w-16 items-center justify-center rounded-full bg-pink-100 text-pink-500 ring-1 ring-pink-200 outline-none focus-visible:ring-4 focus-visible:ring-pink-400"
          >
            <motion.span
              animate={reduced ? undefined : { scale: [1, 1.12, 1] }}
              transition={{ duration: 1.6, repeat: Infinity }}
              className="flex"
            >
              <Heart size={28} className="fill-pink-400" />
            </motion.span>
          </motion.button>
        </div>

        <p aria-live="polite" className="text-sm font-bold text-pink-500">
          {hugs === 0
            ? "Tap the heart to send a hug"
            : `${hugs} ${hugs === 1 ? "hug" : "hugs"} sent`}
        </p>
        <p className="font-display mt-4 text-2xl text-slate-800 sm:text-3xl">
          A little corner of the internet, made with love.
        </p>
        <p className="mt-2 text-sm font-semibold text-slate-500">
          Forever your biggest fans
        </p>
      </footer>
    </main>
  );
}

export default Home;
