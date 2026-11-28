"use client";

import { motion, useReducedMotion } from "framer-motion";

// Phones keep two shapes tucked into the corners so none sit behind the headline.
const SHAPES = [
  { color: "bg-primary-container", size: "h-20 w-20", pos: "-left-6 -top-4 sm:left-[8%] sm:top-[15%]", duration: 6 },
  { color: "bg-tertiary-container", size: "h-14 w-14", pos: "hidden sm:block left-[22%] top-[55%]", duration: 7 },
  { color: "bg-secondary-container", size: "h-16 w-16", pos: "hidden sm:block right-[18%] top-[20%]", duration: 5.5 },
  { color: "bg-primary-container", size: "h-24 w-24", pos: "-bottom-6 -right-8 sm:bottom-auto sm:right-[8%] sm:top-[50%]", duration: 8 },
  { color: "bg-secondary-container", size: "h-12 w-12", pos: "hidden sm:block left-[45%] top-[10%]", duration: 6.5 },
  { color: "bg-tertiary-container", size: "h-16 w-16", pos: "hidden sm:block right-[35%] top-[65%]", duration: 7.5 },
];

export default function HeroShapes() {
  const reduceMotion = useReducedMotion();

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {SHAPES.map((shape, i) => (
        <motion.div
          key={i}
          className={`absolute rounded-[40%] opacity-30 ${shape.color} ${shape.size} ${shape.pos}`}
          // Same keys either way: `undefined` drops the server-rendered will-change and fails hydration.
          animate={
            reduceMotion
              ? { y: 0, rotate: 0 }
              : { y: [0, -18, 0], rotate: [0, 8, 0] }
          }
          transition={{ duration: shape.duration, repeat: Infinity, ease: "easeInOut" }}
        />
      ))}
    </div>
  );
}
