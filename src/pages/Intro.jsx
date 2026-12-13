import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";

/* Change the words here */
const TITLE = "From Dadu Finger ";
const MESSAGE = "With all my love, for Aayush and Ashvika";

const fontCss = `@import url('https://fonts.googleapis.com/css2?family=Bagel+Fat+One&family=Quicksand:wght@600;700&display=swap');`;
const display = { fontFamily: "'Bagel Fat One',system-ui,sans-serif" };

function GiftBox({ reduced }) {
  const shake = { delay: 0.3, duration: 0.8 };
  return (
    <motion.svg
      viewBox="0 0 220 220"
      aria-hidden="true"
      className="h-[34svh] max-h-72 overflow-visible"
      initial={reduced ? false : { scale: 0 }}
      animate={{ scale: 1 }}
      transition={{ type: "spring", stiffness: 130, damping: 12 }}
    >
      {/* stars and hearts bursting out */}
      {!reduced &&
        Array.from({ length: 14 }, (_, i) => {
          const a = Math.PI * (1.05 + (i / 13) * 0.9);
          return (
            <motion.text
              key={i}
              x="110"
              y="100"
              textAnchor="middle"
              fontSize={16 + (i % 3) * 8}
              fill={["#FFD23F", "#FF9ED2", "#9ADCFF"][i % 3]}
              initial={{ x: 0, y: 0, opacity: 0 }}
              animate={{
                x: Math.cos(a) * (90 + (i % 4) * 22),
                y: Math.sin(a) * (90 + (i % 4) * 22),
                opacity: [0, 1, 1, 0.5],
              }}
              transition={{
                delay: 1.3 + (i % 5) * 0.06,
                duration: 1.4,
                ease: "easeOut",
              }}
            >
              {i % 2 ? "★" : "♥"}
            </motion.text>
          );
        })}

      {/* box */}
      <motion.g
        animate={reduced ? undefined : { x: [0, -8, 8, -6, 6, 0] }}
        transition={shake}
      >
        <rect x="45" y="105" width="130" height="100" rx="10" fill="#9B6BFF" />
        <rect x="98" y="105" width="24" height="100" fill="#FFD23F" />
      </motion.g>

      {/* lid with bow */}
      <motion.g
        animate={reduced ? undefined : { y: -70, x: 35, rotate: 22 }}
        transition={{ delay: 1.2, type: "spring", stiffness: 140, damping: 11 }}
      >
        <rect x="35" y="80" width="150" height="32" rx="8" fill="#B491FF" />
        <rect x="98" y="80" width="24" height="32" fill="#FFD23F" />
        <path
          d="M110 80C80 40 55 70 110 80C165 70 140 40 110 80Z"
          fill="#FF9ED2"
          stroke="#FF9ED2"
          strokeWidth="6"
          strokeLinejoin="round"
        />
      </motion.g>
    </motion.svg>
  );
}

export default function Intro({ onDone }) {
  const reduced = useReducedMotion();
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setLeaving(true), 6000); // opens Home by itself
    return () => clearTimeout(t);
  }, []);

  return (
    <motion.main
      className="relative flex min-h-[100svh] flex-col items-center justify-center overflow-hidden bg-[#0E1633] px-6 text-center text-white"
      style={{ fontFamily: "'Quicksand',system-ui,sans-serif" }}
      animate={
        leaving
          ? { opacity: 0, scale: reduced ? 1 : 1.15 }
          : { opacity: 1, scale: 1 }
      }
      transition={{ duration: 0.7 }}
      onAnimationComplete={() => leaving && onDone()}
    >
      <style>{fontCss}</style>

      {!reduced &&
        Array.from({ length: 24 }, (_, i) => (
          <motion.span
            key={i}
            aria-hidden="true"
            className="absolute text-pink-300"
            style={{
              left: `${(i * 41 + 3) % 100}%`,
              fontSize: 10 + (i % 4) * 5,
            }}
            initial={{ top: "105%", opacity: 0.8 }}
            animate={{ top: "-10%", opacity: 0 }}
            transition={{
              duration: 5 + (i % 4),
              delay: (i % 8) * 0.4,
              repeat: Infinity,
            }}
          >
            {i % 3 ? "✦" : "♥"}
          </motion.span>
        ))}

      <GiftBox reduced={reduced} />

      <h1
        aria-label={TITLE}
        className="relative mt-6 text-6xl text-[#FFD23F] sm:text-8xl"
        style={display}
      >
        {[...TITLE].map((ch, i) => (
          <motion.span
            key={i}
            aria-hidden="true"
            className="inline-block whitespace-pre"
            initial={reduced ? false : { opacity: 0, y: 40, scale: 0.3 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{
              delay: 1.6 + i * 0.1,
              type: "spring",
              stiffness: 200,
              damping: 12,
            }}
          >
            {ch}
          </motion.span>
        ))}
      </h1>

      <motion.p
        className="relative mt-4 text-lg font-bold text-slate-200"
        initial={reduced ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2.8, duration: 0.8 }}
      >
        {MESSAGE}
      </motion.p>

      <button
        type="button"
        onClick={() => setLeaving(true)}
        className="relative mt-8 min-h-12 rounded-full bg-[#FF9ED2] px-8 font-bold text-[#0E1633] active:scale-95"
      >
        Open our little world
      </button>
    </motion.main>
  );
}
