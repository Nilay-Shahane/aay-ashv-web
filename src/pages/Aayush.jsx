import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AnimatePresence,
  animate,
  motion,
  useAnimationControls,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { ArrowLeft, Fingerprint, RotateCcw, X, Zap } from "lucide-react";

/* -------------------------------------------------------------------------- */
/*  Palette + fonts                                                            */
/* -------------------------------------------------------------------------- */

const GOLD = "#FFC83D";
const RED = "#FF4B55";
const ARC = "#7DF3FF";
const SKY = "#75AADB"; // Argentina sky blue
const NIGHT = "#0A0D1A";

const fontCss = `
@import url('https://fonts.googleapis.com/css2?family=Bangers&family=Quicksand:wght@500;600;700&display=swap');
.font-comic{font-family:'Bangers','Impact',system-ui,sans-serif;letter-spacing:0.04em}
.font-body{font-family:'Quicksand',system-ui,sans-serif}
`;

const photos = ["/aay2.jpg", "/aay3.jpg", "/aay4.jpg", "/aay5.jpg"];

/* -------------------------------------------------------------------------- */
/*  Small helpers                                                              */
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

function SectionHead({ title, color, children }) {
  return (
    <div className="mx-auto max-w-3xl px-5 text-center">
      <motion.h2
        initial={{ opacity: 0, scale: 0.85, rotate: -2 }}
        whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
        viewport={{ once: true, amount: 0.6 }}
        transition={{ type: "spring", stiffness: 220, damping: 16 }}
        className="font-comic text-5xl sm:text-7xl"
        style={{ color, textShadow: "3px 3px 0 rgba(0,0,0,0.5)" }}
      >
        {title}
      </motion.h2>
      <p className="mt-4 text-base font-semibold text-slate-300 sm:text-lg">
        {children}
      </p>
    </div>
  );
}

function CountUp({ to, className }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-15%" });
  const val = useMotionValue(0);
  const text = useTransform(val, (v) => Math.round(v).toString());
  useEffect(() => {
    if (!inView) return;
    const controls = animate(val, to, { duration: 1.6, ease: "easeOut" });
    return () => controls.stop();
  }, [inView, to, val]);
  return (
    <motion.span ref={ref} className={className}>
      {text}
    </motion.span>
  );
}

/* -------------------------------------------------------------------------- */
/*  Cursor ring (desktop only)                                                 */
/* -------------------------------------------------------------------------- */

function Cursor({ heroMode }) {
  const canHover = useMediaQuery("(hover: hover) and (pointer: fine)");
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const sx = useSpring(x, { stiffness: 500, damping: 40 });
  const sy = useSpring(y, { stiffness: 500, damping: 40 });
  const [big, setBig] = useState(false);

  useEffect(() => {
    if (!canHover) return;
    const move = (e) => {
      x.set(e.clientX);
      y.set(e.clientY);
    };
    const over = (e) =>
      setBig(Boolean(e.target.closest?.("button, a, [data-hover]")));
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerover", over);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerover", over);
    };
  }, [canHover, x, y]);

  if (!canHover) return null;
  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[70] -ml-4 -mt-4 h-8 w-8 rounded-full border-2"
      style={{ x: sx, y: sy }}
      animate={{
        scale: big ? 1.8 : 1,
        borderColor: heroMode ? GOLD : ARC,
        backgroundColor: big ? "rgba(125,243,255,0.15)" : "rgba(0,0,0,0)",
      }}
      transition={{ duration: 0.2 }}
    />
  );
}

/* -------------------------------------------------------------------------- */
/*  Hero: hold the arc reactor to power up                                     */
/* -------------------------------------------------------------------------- */

function PopWords({ words, delay = 0, reduced }) {
  return (
    <span aria-hidden="true">
      {words.map(([w, color], i) => (
        <motion.span
          key={w}
          className="mr-[0.22em] inline-block last:mr-0"
          style={{ color }}
          initial={reduced ? false : { scale: 0, rotate: -12, opacity: 0 }}
          animate={{ scale: 1, rotate: 0, opacity: 1 }}
          transition={{
            type: "spring",
            stiffness: 300,
            damping: 14,
            delay: delay + i * 0.14,
          }}
        >
          {w}
        </motion.span>
      ))}
    </span>
  );
}

function Hero({ heroMode, setHeroMode, reduced }) {
  const charge = useMotionValue(0);
  const holding = useRef(false);
  const [burst, setBurst] = useState(0);
  const [flash, setFlash] = useState(false);

  const pct = useTransform(charge, (v) => `${Math.round(v * 100)}%`);
  const status = useTransform(charge, (v) =>
    v >= 1 ? "Online" : v > 0 ? "Charging" : "Standby",
  );
  const glowScale = useTransform(charge, [0, 1], [0.7, 1.35]);
  const glowOpacity = useTransform(charge, [0, 1], [0.25, 0.95]);
  const ringOpacity = useTransform(charge, (v) => (v > 0 ? 1 : 0));

  const tx = useMotionValue(0);
  const ty = useMotionValue(0);
  const rotX = useSpring(useTransform(ty, [-0.5, 0.5], [10, -10]), {
    stiffness: 120,
    damping: 16,
  });
  const rotY = useSpring(useTransform(tx, [-0.5, 0.5], [-10, 10]), {
    stiffness: 120,
    damping: 16,
  });

  const accent = heroMode ? GOLD : ARC;

  useEffect(() => {
    if (heroMode) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const cur = charge.get();
      const next = Math.min(
        1,
        Math.max(0, cur + (holding.current ? dt / 1.5 : -dt / 1.1)),
      );
      if (next !== cur) charge.set(next);
      if (next >= 1) {
        holding.current = false;
        setHeroMode(true);
        setBurst((b) => b + 1);
        if (!reduced) setFlash(true);
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [heroMode, charge, reduced, setHeroMode]);

  const start = () => {
    holding.current = true;
  };
  const stop = () => {
    holding.current = false;
  };
  const powerDown = () => {
    setHeroMode(false);
    charge.set(0);
  };

  const onMove = (e) => {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    tx.set((e.clientX - r.left) / r.width - 0.5);
    ty.set((e.clientY - r.top) / r.height - 0.5);
  };

  return (
    <section className="relative z-10 mx-auto grid min-h-[100svh] max-w-6xl items-center gap-10 px-5 pb-16 pt-28 lg:grid-cols-2 lg:gap-12 lg:pt-24">
      {/* Words */}
      <div className="text-center lg:text-left">
        <h1
          aria-label="Aayush's Universe"
          className="font-comic text-[clamp(3.4rem,15vw,7.5rem)] leading-[0.95]"
          style={{ textShadow: "4px 4px 0 rgba(0,0,0,0.55)" }}
        >
          <PopWords
            reduced={reduced}
            words={[
              ["Aayush's", GOLD],
              ["Universe", RED],
            ]}
          />
          <motion.span
            aria-hidden="true"
            className="ml-2 inline-block"
            initial={reduced ? false : { scale: 0, rotate: -90 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{
              type: "spring",
              stiffness: 260,
              damping: 12,
              delay: 0.5,
            }}
          >
            ⚡
          </motion.span>
        </h1>

        <motion.p
          initial={reduced ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 0.6 }}
          className="mt-5 text-lg font-bold text-slate-200 sm:text-xl"
        >
          Football. Superheroes. Chess. Adventure.
        </motion.p>
        <motion.p
          initial={reduced ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1, duration: 0.6 }}
          className="mt-2 text-base font-semibold text-slate-400"
        >
          Welcome, legend. Your universe awaits!
        </motion.p>
      </div>

      {/* Reactor */}
      <div className="relative flex flex-col items-center">
        <div className="[perspective:900px]">
          <motion.button
            type="button"
            aria-label="Hold to power up the arc reactor"
            onPointerDown={start}
            onPointerUp={stop}
            onPointerLeave={(e) => {
              stop();
              if (e.pointerType === "mouse") {
                tx.set(0);
                ty.set(0);
              }
            }}
            onPointerCancel={stop}
            onPointerMove={onMove}
            onBlur={stop}
            onKeyDown={(e) => {
              if ((e.key === " " || e.key === "Enter") && !e.repeat) {
                e.preventDefault();
                start();
              }
            }}
            onKeyUp={stop}
            onContextMenu={(e) => e.preventDefault()}
            whileTap={{ scale: 0.97 }}
            style={{
              rotateX: rotX,
              rotateY: rotY,
              touchAction: "pan-y",
              WebkitTouchCallout: "none",
              WebkitTapHighlightColor: "transparent",
            }}
            className="relative block aspect-square w-[min(78vw,380px)] select-none rounded-full outline-none focus-visible:ring-4 focus-visible:ring-white/70"
          >
            <motion.span
              className="absolute inset-[12%] block rounded-full"
              style={{
                scale: glowScale,
                opacity: glowOpacity,
                background: `radial-gradient(circle, ${accent} 0%, transparent 70%)`,
                filter: "blur(26px)",
              }}
            />

            {/* spinning rings */}
            <motion.svg
              viewBox="0 0 200 200"
              className="absolute inset-0 h-full w-full"
              animate={reduced ? undefined : { rotate: 360 }}
              transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
            >
              <circle
                cx="100"
                cy="100"
                r="96"
                fill="none"
                stroke={accent}
                strokeOpacity="0.5"
                strokeWidth="2"
                strokeDasharray="1 7"
                style={{ transition: "stroke 0.5s" }}
              />
              <circle
                cx="100"
                cy="100"
                r="88"
                fill="none"
                stroke={accent}
                strokeOpacity="0.7"
                strokeWidth="3"
                strokeDasharray="30 12"
                style={{ transition: "stroke 0.5s" }}
              />
            </motion.svg>
            <motion.svg
              viewBox="0 0 200 200"
              className="absolute inset-0 h-full w-full"
              animate={reduced ? undefined : { rotate: -360 }}
              transition={{ duration: 26, repeat: Infinity, ease: "linear" }}
            >
              <circle
                cx="100"
                cy="100"
                r="79"
                fill="none"
                stroke={accent}
                strokeOpacity="0.6"
                strokeWidth="2"
                strokeDasharray="60 18"
                style={{ transition: "stroke 0.5s" }}
              />
            </motion.svg>

            {/* charge ring */}
            <svg
              viewBox="0 0 200 200"
              className="absolute inset-0 h-full w-full"
            >
              <circle
                cx="100"
                cy="100"
                r="70"
                fill="none"
                stroke="rgba(255,255,255,0.12)"
                strokeWidth="5"
              />
              <g transform="rotate(-90 100 100)">
                <motion.circle
                  cx="100"
                  cy="100"
                  r="70"
                  fill="none"
                  stroke={accent}
                  strokeWidth="6"
                  strokeLinecap="round"
                  style={{
                    pathLength: charge,
                    opacity: ringOpacity,
                    transition: "stroke 0.5s",
                  }}
                />
              </g>
            </svg>

            {/* photo core */}
            <span
              className="absolute inset-[22%] block overflow-hidden rounded-full border-4 bg-slate-900"
              style={{
                borderColor: accent,
                boxShadow: `0 0 40px ${accent}88`,
                transition: "border-color 0.5s, box-shadow 0.5s",
              }}
            >
              <img
                src="/aay1.jpg"
                alt="Aayush"
                draggable={false}
                className="h-full w-full object-cover object-[50%_25%]"
              />
            </span>

            {/* sparks */}
            <span className="pointer-events-none absolute inset-0 block">
              {burst > 0 &&
                Array.from({ length: 16 }).map((_, i) => {
                  const a = (i / 16) * Math.PI * 2;
                  return (
                    <motion.span
                      key={`${burst}-${i}`}
                      className="absolute left-1/2 top-1/2 -ml-1 -mt-1 h-2 w-2 rounded-full"
                      style={{ background: GOLD }}
                      initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
                      animate={{
                        x: Math.cos(a) * 190,
                        y: Math.sin(a) * 190,
                        opacity: 0,
                        scale: 0.3,
                      }}
                      transition={{ duration: 0.9, ease: "easeOut" }}
                    />
                  );
                })}
            </span>
          </motion.button>
        </div>

        {/* HUD readouts */}
        <div className="mt-6 grid w-[min(78vw,380px)] grid-cols-3 gap-2 text-center text-xs font-bold sm:text-sm">
          <div className="rounded-xl bg-white/[0.06] px-2 py-2 ring-1 ring-white/10">
            <p className="text-slate-400">Power</p>
            <motion.p className="font-comic text-xl" style={{ color: accent }}>
              {pct}
            </motion.p>
          </div>
          <div className="rounded-xl bg-white/[0.06] px-2 py-2 ring-1 ring-white/10">
            <p className="text-slate-400">Suit</p>
            <motion.p className="font-comic text-xl" style={{ color: accent }}>
              {status}
            </motion.p>
          </div>
          <div className="rounded-xl bg-white/[0.06] px-2 py-2 ring-1 ring-white/10">
            <p className="text-slate-400">Mode</p>
            <p className="font-comic text-xl" style={{ color: accent }}>
              {heroMode ? "Hero" : "Normal"}
            </p>
          </div>
        </div>

        <p className="mt-4 flex items-center justify-center gap-2 text-sm font-bold text-slate-300">
          <Fingerprint size={16} />
          {heroMode ? "Hero mode is on!" : "Press and hold the glowing ring"}
        </p>
        {heroMode && (
          <button
            type="button"
            onClick={powerDown}
            className="mt-3 flex min-h-11 items-center gap-2 rounded-full bg-white/10 px-5 text-sm font-bold ring-1 ring-white/20"
          >
            <RotateCcw size={16} /> Power down
          </button>
        )}
      </div>

      {/* Screen flash when fully charged */}
      <AnimatePresence>
        {flash && (
          <motion.div
            key="flash"
            className="pointer-events-none fixed inset-0 z-[60] bg-white"
            initial={{ opacity: 0.85 }}
            animate={{ opacity: 0 }}
            transition={{ duration: 0.7 }}
            onAnimationComplete={() => setFlash(false)}
          />
        )}
      </AnimatePresence>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  Memories: vertical scroll drives a sideways gallery                        */
/* -------------------------------------------------------------------------- */

function Gallery({ reduced }) {
  const sectionRef = useRef(null);
  const trackRef = useRef(null);
  const [shift, setShift] = useState(0);
  const [open, setOpen] = useState(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });
  const x = useTransform(scrollYProgress, [0, 1], [0, -shift]);

  useEffect(() => {
    const measure = () => {
      if (!trackRef.current) return;
      setShift(Math.max(0, trackRef.current.scrollWidth - window.innerWidth));
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [reduced]);

  useEffect(() => {
    if (open === null) return;
    const onKey = (e) => e.key === "Escape" && setOpen(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const tilts = [-3, 2, -2, 3];

  const card = (photo, i) => (
    <motion.button
      key={photo}
      type="button"
      onClick={() => setOpen(i)}
      aria-label={`Open memory ${i + 1}`}
      whileHover={reduced ? undefined : { y: -10, rotate: 0, scale: 1.03 }}
      whileTap={{ scale: 0.97 }}
      style={{ rotate: reduced ? 0 : tilts[i % tilts.length] }}
      className="relative block h-[56svh] max-h-[460px] w-[72vw] max-w-[340px] shrink-0 overflow-hidden rounded-3xl border-4 border-white/90 bg-slate-800 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.8)] outline-none focus-visible:ring-4 focus-visible:ring-[#FFC83D]"
    >
      <img
        src={photo}
        alt={`Aayush memory ${i + 1}`}
        loading="lazy"
        draggable={false}
        className="h-full w-full object-cover"
      />
    </motion.button>
  );

  return (
    <>
      {reduced ? (
        <section className="relative z-10 mx-auto max-w-6xl px-5 py-20">
          <SectionHead title="My memories 📸" color="#ffffff">
            Tap a photo to see it bigger.
          </SectionHead>
          <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-4">
            {photos.map((p, i) => card(p, i))}
          </div>
        </section>
      ) : (
        <section
          ref={sectionRef}
          className="relative z-10"
          style={{ height: `${photos.length * 70 + 60}svh` }}
        >
          <div className="sticky top-0 flex h-[100svh] flex-col justify-center gap-8 overflow-hidden">
            <SectionHead title="My memories 📸" color="#ffffff">
              Keep scrolling. Tap a photo to see it bigger.
            </SectionHead>
            <motion.div
              ref={trackRef}
              style={{ x }}
              className="flex w-max items-center gap-6 px-[8vw] py-4"
            >
              {photos.map((p, i) => card(p, i))}
            </motion.div>
            <div className="mx-auto h-1.5 w-40 overflow-hidden rounded-full bg-white/10">
              <motion.div
                className="h-full origin-left rounded-full"
                style={{ scaleX: scrollYProgress, background: GOLD }}
              />
            </div>
          </div>
        </section>
      )}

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
              alt={`Aayush memory ${open + 1}`}
              initial={{ scale: 0.75, rotate: -4, opacity: 0 }}
              animate={{ scale: 1, rotate: 0, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ type: "spring", stiffness: 260, damping: 22 }}
              className="max-h-[85svh] max-w-full rounded-3xl border-4 border-white object-contain"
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
    </>
  );
}

/* -------------------------------------------------------------------------- */
/*  Messi zone: penalty shoot-out                                              */
/* -------------------------------------------------------------------------- */

function GoalGame({ reduced }) {
  const stage = useRef(null);
  const ball = useAnimationControls();
  const keeper = useAnimationControls();
  const net = useAnimationControls();
  const alive = useRef(true);
  const [goals, setGoals] = useState(0);
  const [tries, setTries] = useState(0);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  const shoot = async () => {
    if (busy || !stage.current) return;
    setBusy(true);
    setMsg(null);
    const r = stage.current.getBoundingClientRect();
    const zones = [-1, 0, 1];
    const zone = zones[Math.floor(Math.random() * 3)];
    const saved = Math.random() < 0.25;
    const others = zones.filter((z) => z !== zone);
    const keeperZone = saved ? zone : others[Math.floor(Math.random() * 2)];

    keeper.start({
      x: keeperZone * r.width * 0.13,
      rotate: keeperZone * 18,
      transition: { duration: 0.35, ease: "easeOut" },
    });
    await ball.start({
      x: zone * r.width * 0.13,
      y: -r.height * 0.6,
      scale: 0.55,
      rotate: 540,
      transition: { duration: reduced ? 0.01 : 0.65, ease: [0.2, 0.7, 0.3, 1] },
    });
    if (!alive.current) return;

    setTries((t) => t + 1);
    if (saved) {
      setMsg("Saved!");
    } else {
      setGoals((g) => g + 1);
      setMsg("GOAL!");
      if (!reduced)
        net.start({ scale: [1, 1.06, 0.98, 1], transition: { duration: 0.4 } });
    }
    await wait(1000);
    if (!alive.current) return;
    ball.set({ x: 0, y: 0, scale: 1, rotate: 0 });
    keeper.start({ x: 0, rotate: 0, transition: { duration: 0.3 } });
    setMsg(null);
    setBusy(false);
  };

  return (
    <div className="mx-auto mt-12 w-full max-w-2xl px-4">
      <div
        ref={stage}
        className="relative aspect-[16/11] w-full overflow-hidden rounded-3xl border-4 border-white/80 shadow-[0_30px_70px_-30px_rgba(0,0,0,0.9)]"
        style={{
          background:
            "repeating-linear-gradient(0deg,#1d6b34 0 36px,#1a5f2e 36px 72px)",
        }}
      >
        {/* pitch markings */}
        <div className="absolute left-[18%] top-0 h-[48%] w-[64%] border-2 border-t-0 border-white/50" />
        <div className="absolute left-1/2 top-[36%] -ml-1 h-2 w-2 rounded-full bg-white/70" />

        {/* goal */}
        <div className="absolute left-[26%] top-[8%] h-[26%] w-[48%]">
          <motion.div
            animate={net}
            className="h-full w-full rounded-t-md border-4 border-b-0 border-white"
            style={{
              background:
                "repeating-linear-gradient(45deg,rgba(255,255,255,0.22) 0 2px,transparent 2px 10px), repeating-linear-gradient(-45deg,rgba(255,255,255,0.22) 0 2px,transparent 2px 10px)",
            }}
          />
        </div>

        {/* keeper */}
        <div className="absolute left-1/2 top-[15%] -ml-6">
          <motion.span animate={keeper} className="block text-5xl">
            🧤
          </motion.span>
        </div>

        {/* ball */}
        <div className="absolute bottom-[7%] left-1/2 -ml-7">
          <motion.span
            animate={ball}
            className="block text-5xl drop-shadow-[0_8px_8px_rgba(0,0,0,0.4)] sm:text-6xl"
          >
            ⚽
          </motion.span>
        </div>

        <AnimatePresence>
          {msg && (
            <motion.div
              key={`${msg}-${tries}`}
              className="pointer-events-none absolute inset-0 flex items-center justify-center"
              initial={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <motion.span
                className="font-comic text-6xl sm:text-8xl"
                style={{ color: GOLD, textShadow: "4px 4px 0 #000" }}
                initial={{ scale: 0, rotate: -15 }}
                animate={{ scale: 1, rotate: -4 }}
                exit={{ scale: 1.4, opacity: 0 }}
                transition={{ type: "spring", stiffness: 300, damping: 12 }}
              >
                {msg}
              </motion.span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="mt-5 flex flex-col items-center gap-3 sm:flex-row sm:justify-between">
        <p aria-live="polite" className="text-base font-bold text-slate-200">
          Goals: <span style={{ color: SKY }}>{goals}</span> from {tries}{" "}
          {tries === 1 ? "shot" : "shots"}
        </p>
        <button
          type="button"
          onClick={shoot}
          disabled={busy}
          className="font-comic min-h-12 w-full rounded-full px-10 text-2xl text-[#0A0D1A] transition active:scale-95 disabled:opacity-60 sm:w-auto"
          style={{ background: SKY }}
        >
          Shoot! ⚽
        </button>
      </div>
    </div>
  );
}

function MessiZone({ reduced }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const tenY = useTransform(
    scrollYProgress,
    [0, 1],
    reduced ? ["0%", "0%"] : ["-18%", "18%"],
  );

  const stats = [
    { to: 8, label: "Ballon d'Or awards" },
    { to: 2022, label: "World Cup champion" },
    { to: 10, label: "The shirt number" },
  ];

  return (
    <section ref={ref} className="relative z-10 overflow-hidden py-20 sm:py-28">
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            "repeating-linear-gradient(90deg,rgba(117,170,219,0.16) 0 48px,rgba(255,255,255,0.05) 48px 96px)",
          WebkitMaskImage:
            "linear-gradient(to bottom,transparent,black 18%,black 82%,transparent)",
          maskImage:
            "linear-gradient(to bottom,transparent,black 18%,black 82%,transparent)",
        }}
      />
      <motion.div
        aria-hidden="true"
        style={{ y: tenY }}
        className="font-comic pointer-events-none absolute inset-x-0 top-1/2 -mt-[19vw] select-none text-center text-[38vw] leading-none text-white/[0.07] sm:-mt-52 sm:text-[26rem]"
      >
        10
      </motion.div>

      <div className="relative">
        <SectionHead title="The Messi zone 🐐" color={SKY}>
          A little magic, a lot of football. The greatest of all time!
        </SectionHead>

        <div className="mx-auto mt-10 grid max-w-2xl grid-cols-3 gap-3 px-4">
          {stats.map((s) => (
            <div
              key={s.label}
              className="rounded-2xl bg-white/[0.07] px-2 py-4 text-center ring-1 ring-white/15 backdrop-blur-sm"
            >
              <CountUp
                to={s.to}
                className="font-comic block text-4xl sm:text-5xl"
              />
              <p className="mt-1 text-xs font-bold text-slate-300 sm:text-sm">
                {s.label}
              </p>
            </div>
          ))}
        </div>

        <p className="mt-12 text-center text-lg font-bold text-white">
          Your turn. Take a penalty!
        </p>
        <GoalGame reduced={reduced} />
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  Ice hockey: flick the puck                                                 */
/* -------------------------------------------------------------------------- */

function HockeyArena({ reduced }) {
  const rinkRef = useRef(null);
  const puckRef = useRef(null);
  const goalRef = useRef(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const lock = useRef(false);
  const timers = useRef([]);
  const [score, setScore] = useState(0);
  const [cheer, setCheer] = useState(false);

  useEffect(() => {
    const list = timers.current;
    return () => list.forEach(clearTimeout);
  }, []);

  const checkGoal = () => {
    if (lock.current || !puckRef.current || !goalRef.current) return;
    const p = puckRef.current.getBoundingClientRect();
    const g = goalRef.current.getBoundingClientRect();
    const cx = p.left + p.width / 2;
    const cy = p.top + p.height / 2;
    if (cx > g.left && cy > g.top && cy < g.bottom) {
      lock.current = true;
      setScore((s) => s + 1);
      setCheer(true);
      timers.current.push(
        setTimeout(() => {
          setCheer(false);
          animate(x, 0, { type: "spring", stiffness: 120, damping: 18 });
          animate(y, 0, { type: "spring", stiffness: 120, damping: 18 });
        }, 1000),
        setTimeout(() => {
          lock.current = false;
        }, 1700),
      );
    }
  };

  return (
    <section className="relative z-10 px-4 py-20 sm:py-28">
      <SectionHead title="Ice hockey arena 🏒" color="#6FD8FF">
        Time to hit the ice! Flick the puck into the goal.
      </SectionHead>

      <div
        ref={rinkRef}
        className="relative mx-auto mt-10 h-[min(56svh,340px)] w-full max-w-3xl overflow-hidden rounded-[2.5rem] border-4 border-[#9CC4E4] shadow-[0_30px_70px_-30px_rgba(0,0,0,0.9)]"
        style={{ background: "linear-gradient(180deg,#F2FAFF,#CDE6F8)" }}
      >
        <div className="absolute left-[28%] top-0 h-full w-1.5 bg-blue-400/60" />
        <div className="absolute left-[72%] top-0 h-full w-1.5 bg-blue-400/60" />
        <div className="absolute left-1/2 top-0 h-full w-1 -translate-x-1/2 bg-red-400/70" />
        <div className="absolute left-1/2 top-1/2 h-24 w-24 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-blue-400/60" />
        <p className="absolute inset-x-0 top-3 text-center text-xs font-bold text-slate-500 sm:text-sm">
          Drag and flick the puck
        </p>

        {/* goal */}
        <div
          ref={goalRef}
          className="absolute right-0 top-1/2 h-28 w-14 -translate-y-1/2 rounded-l-2xl border-2 border-r-0 border-red-500"
          style={{
            background:
              "repeating-linear-gradient(45deg,rgba(220,38,38,0.28) 0 4px,transparent 4px 9px)",
          }}
        />

        {/* puck */}
        <motion.div
          ref={puckRef}
          drag
          dragConstraints={rinkRef}
          dragElastic={0.15}
          dragTransition={{
            power: 0.6,
            timeConstant: 900,
            bounceStiffness: 260,
            bounceDamping: 16,
          }}
          onDragEnd={() => timers.current.push(setTimeout(checkGoal, 60))}
          onDragTransitionEnd={checkGoal}
          whileDrag={{ scale: 1.12 }}
          aria-label="Hockey puck"
          style={{ x, y, touchAction: "none" }}
          className="absolute left-[10%] top-1/2 -mt-7 h-14 w-14 cursor-grab rounded-full bg-slate-900 shadow-[0_10px_16px_rgba(0,0,0,0.35)] ring-4 ring-slate-700 active:cursor-grabbing"
          data-hover
        >
          <span className="absolute inset-x-2 top-1.5 block h-3 rounded-full bg-white/25" />
        </motion.div>

        <AnimatePresence>
          {cheer && (
            <motion.div
              key="cheer"
              className="pointer-events-none absolute inset-0 flex items-center justify-center"
              initial={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <motion.span
                className="font-comic text-6xl text-red-500 sm:text-8xl"
                style={{ textShadow: "4px 4px 0 #fff" }}
                initial={{ scale: 0, rotate: 12 }}
                animate={{ scale: 1, rotate: -5 }}
                exit={{ scale: 1.3, opacity: 0 }}
                transition={{ type: "spring", stiffness: 300, damping: 12 }}
              >
                {reduced ? "GOAL!" : "🚨 GOAL! 🚨"}
              </motion.span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <p
        aria-live="polite"
        className="mt-5 text-center text-base font-bold text-slate-200"
      >
        Goals scored: <span className="text-[#6FD8FF]">{score}</span>
      </p>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  Superhero HQ                                                               */
/* -------------------------------------------------------------------------- */

function RepulsorStage() {
  const ref = useRef(null);
  const [shots, setShots] = useState([]);
  const [count, setCount] = useState(0);
  const timers = useRef([]);

  useEffect(() => {
    const list = timers.current;
    return () => list.forEach(clearTimeout);
  }, []);

  const fire = (e) => {
    const r = ref.current.getBoundingClientRect();
    const tx = e.clientX - r.left;
    const ty = e.clientY - r.top;
    const sx = r.width / 2;
    const sy = r.height - 40;
    const len = Math.hypot(tx - sx, ty - sy);
    const ang = (Math.atan2(ty - sy, tx - sx) * 180) / Math.PI;
    const id = Date.now() + Math.random();
    setShots((s) => [...s.slice(-5), { id, tx, ty, sx, sy, len, ang }]);
    setCount((c) => c + 1);
    timers.current.push(
      setTimeout(() => setShots((s) => s.filter((x) => x.id !== id)), 900),
    );
  };

  return (
    <div className="mx-auto mt-10 w-full max-w-3xl px-4">
      <div
        ref={ref}
        onPointerDown={fire}
        data-hover
        className="relative h-[300px] cursor-crosshair touch-manipulation select-none overflow-hidden rounded-3xl ring-1 ring-[#7DF3FF]/40 sm:h-[360px]"
        style={{
          background:
            "radial-gradient(ellipse at 50% 100%,rgba(125,243,255,0.25),transparent 60%), linear-gradient(180deg,#0E1630,#070A14)",
        }}
      >
        <div className="absolute inset-3 rounded-2xl border border-dashed border-[#7DF3FF]/30" />
        <p className="pointer-events-none absolute inset-x-0 top-6 px-6 text-center text-sm font-bold text-[#7DF3FF] sm:text-base">
          Tap anywhere to fire a repulsor blast
        </p>
        <p className="pointer-events-none absolute right-6 top-14 font-comic text-2xl text-white/80">
          {count}
        </p>

        {shots.map((s) => (
          <span key={s.id}>
            <motion.span
              className="pointer-events-none absolute block h-1.5 rounded-full"
              style={{
                left: s.sx,
                top: s.sy - 3,
                width: s.len,
                rotate: s.ang,
                originX: 0,
                originY: 0.5,
                background: `linear-gradient(90deg,transparent,${ARC},#fff)`,
                boxShadow: `0 0 14px ${ARC}`,
              }}
              initial={{ scaleX: 0, opacity: 1 }}
              animate={{ scaleX: 1, opacity: [1, 1, 0] }}
              transition={{ duration: 0.4 }}
            />
            <motion.span
              className="pointer-events-none absolute block h-16 w-16 rounded-full border-4"
              style={{ left: s.tx - 32, top: s.ty - 32, borderColor: ARC }}
              initial={{ scale: 0, opacity: 1 }}
              animate={{ scale: 1.8, opacity: 0 }}
              transition={{ delay: 0.25, duration: 0.5 }}
            />
          </span>
        ))}

        <div className="pointer-events-none absolute bottom-3 left-1/2 -ml-8 flex h-16 w-16 items-center justify-center">
          <motion.span
            className="absolute inset-0 rounded-full"
            style={{
              background: `radial-gradient(circle,${ARC}88,transparent 70%)`,
            }}
            animate={{ scale: [1, 1.3, 1], opacity: [0.7, 1, 0.7] }}
            transition={{ duration: 1.8, repeat: Infinity }}
          />
          <span className="relative text-4xl">🦾</span>
        </div>
      </div>
    </div>
  );
}

const assembleItems = ["🦾", "🛡️", "⚡", "🕷️", "🏹", "🔨"];
const scattered = [
  [14, 18],
  [82, 12],
  [16, 78],
  [86, 72],
  [52, 90],
  [48, 8],
];

function AssembleRing({ reduced }) {
  const [assembled, setAssembled] = useState(false);
  return (
    <div className="mx-auto mt-16 flex w-full max-w-3xl flex-col items-center px-4">
      <div className="relative aspect-square w-[min(86vw,420px)]">
        <motion.span
          aria-hidden="true"
          className="absolute inset-[16%] rounded-full border-2 border-dashed"
          style={{ borderColor: GOLD }}
          animate={{
            opacity: assembled ? 0.8 : 0.15,
            rotate: assembled && !reduced ? 360 : 0,
          }}
          transition={{
            opacity: { duration: 0.5 },
            rotate: { duration: 24, repeat: Infinity, ease: "linear" },
          }}
        />
        <motion.p
          aria-live="polite"
          className="font-comic absolute inset-0 flex items-center justify-center text-center text-4xl sm:text-5xl"
          style={{ color: GOLD, textShadow: "3px 3px 0 #000" }}
          animate={{ scale: assembled ? 1 : 0.6, opacity: assembled ? 1 : 0 }}
          transition={{
            type: "spring",
            stiffness: 240,
            damping: 14,
            delay: assembled ? 0.45 : 0,
          }}
        >
          Assembled!
        </motion.p>

        {assembleItems.map((emoji, i) => {
          const a = (i / assembleItems.length) * Math.PI * 2 - Math.PI / 2;
          const target = assembled
            ? {
                left: `${50 + Math.cos(a) * 36}%`,
                top: `${50 + Math.sin(a) * 36}%`,
                rotate: 360,
              }
            : {
                left: `${scattered[i][0]}%`,
                top: `${scattered[i][1]}%`,
                rotate: 0,
              };
          return (
            <motion.span
              key={emoji}
              aria-hidden="true"
              className="absolute block text-5xl drop-shadow-[0_8px_10px_rgba(0,0,0,0.5)] sm:text-6xl"
              style={{ x: "-50%", y: "-50%" }}
              initial={false}
              animate={target}
              transition={{
                type: "spring",
                stiffness: 120,
                damping: 14,
                delay: i * 0.07,
              }}
            >
              {emoji}
            </motion.span>
          );
        })}
      </div>

      <button
        type="button"
        onClick={() => setAssembled((a) => !a)}
        className="font-comic mt-6 min-h-12 rounded-full px-10 text-2xl text-[#0A0D1A] transition active:scale-95"
        style={{ background: assembled ? "#ffffff" : GOLD }}
      >
        {assembled ? "Scatter" : "Avengers, assemble!"}
      </button>
    </div>
  );
}

function FlipCard({ emoji, title, text, color }) {
  const [flipped, setFlipped] = useState(false);
  const face = {
    WebkitBackfaceVisibility: "hidden",
    backfaceVisibility: "hidden",
  };
  return (
    <button
      type="button"
      onClick={() => setFlipped((f) => !f)}
      aria-pressed={flipped}
      aria-label={`${title}. Tap to flip.`}
      className="h-44 w-full [perspective:900px] sm:h-52"
    >
      <motion.span
        className="relative block h-full w-full [transform-style:preserve-3d]"
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={{ type: "spring", stiffness: 160, damping: 18 }}
      >
        <span
          className="absolute inset-0 flex flex-col items-center justify-center gap-2 rounded-2xl p-3 ring-2"
          style={{
            ...face,
            background: `${color}22`,
            borderColor: color,
            boxShadow: `inset 0 0 0 2px ${color}`,
          }}
        >
          <span className="text-5xl">{emoji}</span>
          <span className="font-comic text-2xl" style={{ color }}>
            {title}
          </span>
        </span>
        <span
          className="absolute inset-0 flex items-center justify-center rounded-2xl p-4 text-center text-sm font-bold leading-snug text-[#0A0D1A] sm:text-base"
          style={{ ...face, background: color, transform: "rotateY(180deg)" }}
        >
          {text}
        </span>
      </motion.span>
    </button>
  );
}

function SuperheroHQ({ reduced }) {
  const cards = [
    {
      emoji: "🧠",
      title: "Genius",
      text: "Builds amazing gadgets and fixes any problem.",
      color: GOLD,
    },
    {
      emoji: "🚀",
      title: "Flight",
      text: "Jets in his hands and boots lift him into the sky.",
      color: ARC,
    },
    {
      emoji: "💥",
      title: "Repulsors",
      text: "Blasts of bright energy shoot from his hands.",
      color: RED,
    },
    {
      emoji: "💪",
      title: "Never quits",
      text: "Gets back up every single time.",
      color: "#FFFFFF",
    },
  ];
  return (
    <section className="relative z-10 overflow-hidden py-20 sm:py-28">
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-full"
        style={{
          background:
            "radial-gradient(ellipse at 50% 0%,rgba(224,37,43,0.28),transparent 60%)",
        }}
      />
      <div className="relative">
        <SectionHead title="Superhero HQ 🦾" color={RED}>
          Genius. Billionaire. Superhero. Iron Man!
          <span className="mt-1 block text-slate-400">Avengers assemble!</span>
        </SectionHead>

        <RepulsorStage />

        <div className="mx-auto mt-14 grid max-w-3xl grid-cols-2 gap-3 px-4 sm:gap-4 md:grid-cols-4">
          {cards.map((c) => (
            <FlipCard key={c.title} {...c} />
          ))}
        </div>
        <p className="mt-3 text-center text-sm font-semibold text-slate-400">
          Tap a card to flip it
        </p>

        <AssembleRing reduced={reduced} />
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  Chess corner: knight hopping                                               */
/* -------------------------------------------------------------------------- */

const knightSteps = [
  [1, 2],
  [2, 1],
  [-1, 2],
  [-2, 1],
  [1, -2],
  [2, -1],
  [-1, -2],
  [-2, -1],
];

function knightMoves(r, c) {
  return knightSteps
    .map(([dr, dc]) => [r + dr, c + dc])
    .filter(([a, b]) => a >= 0 && a < 8 && b >= 0 && b < 8);
}

function ChessCorner() {
  const [pos, setPos] = useState([7, 1]);
  const [visited, setVisited] = useState(() => new Set(["7-1"]));
  const [moves, setMoves] = useState(0);

  const legal = new Set(
    knightMoves(pos[0], pos[1]).map(([r, c]) => `${r}-${c}`),
  );

  const hop = (r, c) => {
    const key = `${r}-${c}`;
    if (!legal.has(key)) return;
    setPos([r, c]);
    setVisited((v) => new Set(v).add(key));
    setMoves((m) => m + 1);
  };
  const reset = () => {
    setPos([7, 1]);
    setVisited(new Set(["7-1"]));
    setMoves(0);
  };

  return (
    <section className="relative z-10 px-4 py-20 sm:py-28">
      <SectionHead title="Chess corner ♟️" color={GOLD}>
        Think strategically. Make your move. Checkmate!
        <span className="mt-1 block text-slate-400">
          Hop the knight around the board. Can you visit every square?
        </span>
      </SectionHead>

      <div className="mx-auto mt-10 w-full max-w-[min(92vw,520px)]">
        <div
          className="grid aspect-square grid-cols-8 overflow-hidden rounded-2xl shadow-[0_30px_70px_-30px_rgba(0,0,0,0.9)] ring-4"
          style={{ ["--tw-ring-color"]: `${GOLD}99` }}
        >
          {Array.from({ length: 64 }).map((_, n) => {
            const r = Math.floor(n / 8);
            const c = n % 8;
            const key = `${r}-${c}`;
            const isHere = pos[0] === r && pos[1] === c;
            const isLegal = legal.has(key);
            const dark = (r + c) % 2 === 1;
            return (
              <button
                key={key}
                type="button"
                disabled={!isLegal}
                onClick={() => hop(r, c)}
                aria-label={`${"abcdefgh"[c]}${8 - r}${isHere ? ", knight is here" : ""}${isLegal ? ", tap to move here" : ""}`}
                className="relative flex aspect-square items-center justify-center outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-white"
                style={{ background: dark ? "#3B5BA9" : "#E8EEF9" }}
              >
                {visited.has(key) && !isHere && (
                  <span
                    className="absolute h-2 w-2 rounded-full sm:h-2.5 sm:w-2.5"
                    style={{ background: `${GOLD}`, opacity: 0.8 }}
                  />
                )}
                {isLegal && (
                  <motion.span
                    className="absolute h-3.5 w-3.5 rounded-full sm:h-5 sm:w-5"
                    style={{ background: GOLD, boxShadow: `0 0 12px ${GOLD}` }}
                    animate={{ scale: [1, 1.35, 1] }}
                    transition={{ duration: 1.2, repeat: Infinity }}
                  />
                )}
                {isHere && (
                  <motion.span
                    layoutId="knight"
                    transition={{ type: "spring", stiffness: 300, damping: 22 }}
                    className="relative z-10 block text-[clamp(1.6rem,9vw,3rem)] leading-none"
                    style={{
                      color: GOLD,
                      textShadow: "0 2px 0 #000, 0 0 12px rgba(0,0,0,0.6)",
                    }}
                  >
                    ♞
                  </motion.span>
                )}
              </button>
            );
          })}
        </div>

        <div className="mt-5 flex items-center justify-between gap-3">
          <p
            aria-live="polite"
            className="text-sm font-bold text-slate-200 sm:text-base"
          >
            Squares visited: <span style={{ color: GOLD }}>{visited.size}</span>{" "}
            / 64
            <span className="ml-2 text-slate-400">
              ({moves} {moves === 1 ? "move" : "moves"})
            </span>
          </p>
          <button
            type="button"
            onClick={reset}
            className="flex min-h-11 items-center gap-2 rounded-full bg-white/10 px-5 text-sm font-bold ring-1 ring-white/20"
          >
            <RotateCcw size={16} /> Reset
          </button>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  Page                                                                       */
/* -------------------------------------------------------------------------- */

function Aayush() {
  const navigate = useNavigate();
  const shouldReduce = useReducedMotion();
  const reduced = Boolean(shouldReduce);
  const [heroMode, setHeroMode] = useState(false);

  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });

  return (
    <div
      className="font-body relative min-h-[100svh] overflow-x-clip text-white selection:bg-[#FFC83D] selection:text-black"
      style={{ background: NIGHT }}
    >
      <style>{fontCss}</style>
      <Cursor heroMode={heroMode} />

      {/* Top bar */}
      <motion.div
        aria-hidden="true"
        style={{
          scaleX: progress,
          background: heroMode ? GOLD : `linear-gradient(90deg,${RED},${GOLD})`,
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
        <AnimatePresence>
          {heroMode && (
            <motion.div
              key="badge"
              initial={{ opacity: 0, y: -12, scale: 0.8 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.8 }}
              transition={{ type: "spring", stiffness: 300, damping: 18 }}
              className="pointer-events-none flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-bold text-[#0A0D1A]"
              style={{ background: GOLD }}
            >
              <Zap size={16} className="fill-[#0A0D1A]" /> Hero mode on
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Background HUD grid + glows */}
      <div className="pointer-events-none fixed inset-0" aria-hidden="true">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              "linear-gradient(rgba(125,243,255,0.05) 1px,transparent 1px),linear-gradient(90deg,rgba(125,243,255,0.05) 1px,transparent 1px)",
            backgroundSize: "48px 48px",
            WebkitMaskImage:
              "radial-gradient(ellipse at 50% 30%,black,transparent 75%)",
            maskImage:
              "radial-gradient(ellipse at 50% 30%,black,transparent 75%)",
          }}
        />
        <div
          className="absolute -left-24 top-0 h-72 w-72 rounded-full blur-[100px] transition-colors duration-700 sm:h-[460px] sm:w-[460px] sm:blur-[130px]"
          style={{
            background: heroMode
              ? "rgba(255,200,61,0.22)"
              : "rgba(255,75,85,0.2)",
          }}
        />
        <div className="absolute -right-24 bottom-0 h-72 w-72 rounded-full bg-[#2F6BFF]/20 blur-[100px] sm:h-[460px] sm:w-[460px] sm:blur-[130px]" />
      </div>

      <main>
        <Hero heroMode={heroMode} setHeroMode={setHeroMode} reduced={reduced} />
        <Gallery reduced={reduced} />
        <MessiZone reduced={reduced} />
        <HockeyArena reduced={reduced} />
        <SuperheroHQ reduced={reduced} />
        <ChessCorner />
      </main>

      <footer className="relative z-10 px-5 pb-[max(3rem,env(safe-area-inset-bottom))] pt-16 text-center">
        <motion.p
          initial={{ opacity: 0, scale: 0.8 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ type: "spring", stiffness: 200, damping: 14 }}
          className="font-comic text-5xl sm:text-7xl"
          style={{ color: GOLD, textShadow: "4px 4px 0 rgba(0,0,0,0.55)" }}
        >
          Keep being a legend, Aayush!
        </motion.p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() =>
              window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" })
            }
            className="min-h-12 w-full rounded-full px-8 text-base font-bold text-[#0A0D1A] sm:w-auto"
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

export default Aayush;
