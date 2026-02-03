"use client";

import { motion } from "framer-motion";
import { Check, Grid3X3, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";

// Predefined particle positions to avoid hydration mismatch
const PARTICLES = [
  { x: "20%", y: "30%", animY: "-30%" },
  { x: "80%", y: "20%", animY: "40%" },
  { x: "40%", y: "60%", animY: "-20%" },
  { x: "70%", y: "80%", animY: "35%" },
  { x: "15%", y: "70%", animY: "-25%" },
  { x: "90%", y: "45%", animY: "30%" },
];

export default function SeamlessTextureVisualization() {
  const [tilingOffset, setTilingOffset] = useState(0);
  const [seamStatus, setSeamStatus] = useState<"scanning" | "optimized">("scanning");

  // Animate tiling offset
  useEffect(() => {
    const interval = setInterval(() => {
      setTilingOffset((prev) => (prev + 0.5) % 100);
    }, 50);
    return () => clearInterval(interval);
  }, []);

  // Cycle seam status
  useEffect(() => {
    const interval = setInterval(() => {
      setSeamStatus((prev) => (prev === "scanning" ? "optimized" : "scanning"));
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="relative w-full h-full min-h-[400px] bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 rounded-2xl overflow-hidden border border-white/10">
      {/* Background ambient glow */}
      <div className="absolute inset-0 bg-primary/5 blur-[100px]" />

      {/* HUD Header */}
      <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
          <span className="font-mono text-[10px] uppercase tracking-widest text-white/60">
            Seamless Preview
          </span>
        </div>
        <div className="flex items-center gap-4 font-mono text-[10px] text-white/60">
          <span>TILE: {seamStatus === "scanning" ? "SCANNING" : "OPTIMIZED"}</span>
          <span>MODE: PBR</span>
        </div>
      </div>

      {/* Tiling Grid Display */}
      <div className="absolute inset-0 flex items-center justify-center p-8">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          whileInView={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="relative w-full max-w-md aspect-square"
        >
          {/* Background glow behind texture */}
          <div className="absolute inset-0 bg-primary/20 blur-[60px] rounded-full" />

          {/* Seamless Texture Grid */}
          <div className="relative w-full h-full rounded-xl overflow-hidden border border-white/20 bg-slate-800/50 backdrop-blur-xl">
            {/* Tiling pattern */}
            <svg
              className="absolute inset-0 w-full h-full"
              style={{
                backgroundPosition: `${tilingOffset}px ${tilingOffset}px`,
              }}
            >
              <defs>
                <pattern
                  id="seamlessPattern"
                  x="0"
                  y="0"
                  width="50"
                  height="50"
                  patternUnits="userSpaceOnUse"
                >
                  {/* Wood grain texture pattern */}
                  <rect width="50" height="50" fill="#8B7355" />
                  <path
                    d="M0,10 Q25,15 50,10"
                    stroke="#6B5344"
                    strokeWidth="0.5"
                    fill="none"
                  />
                  <path
                    d="M0,25 Q25,20 50,25"
                    stroke="#7B6345"
                    strokeWidth="0.5"
                    fill="none"
                  />
                  <path
                    d="M0,40 Q25,45 50,40"
                    stroke="#6B5344"
                    strokeWidth="0.5"
                    fill="none"
                  />
                  <path
                    d="M10,0 Q15,25 10,50"
                    stroke="#6B5344"
                    strokeWidth="0.5"
                    fill="none"
                  />
                  <path
                    d="M25,0 Q20,25 25,50"
                    stroke="#7B6345"
                    strokeWidth="0.5"
                    fill="none"
                  />
                  <path
                    d="M40,0 Q45,25 40,50"
                    stroke="#6B5344"
                    strokeWidth="0.5"
                    fill="none"
                  />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#seamlessPattern)" />
            </svg>

            {/* Grid overlay showing seamless edges */}
            <div
              className="absolute inset-0"
              style={{
                backgroundImage: `
                  linear-gradient(to right, rgba(255,255,255,0.05) 1px, transparent 1px),
                  linear-gradient(to bottom, rgba(255,255,255,0.05) 1px, transparent 1px)
                `,
                backgroundSize: "50px 50px",
                backgroundPosition: `${tilingOffset}px ${tilingOffset}px`,
              }}
            />

            {/* Seam scan line */}
            {seamStatus === "scanning" && (
              <motion.div
                initial={{ y: 0 }}
                animate={{ y: ["0%", "100%", "0%"] }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: "linear",
                }}
                className="absolute left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-cyan-400 to-transparent"
              />
            )}

            {/* Corner indicators showing seamless edges */}
            <div className="absolute top-2 left-2 w-8 h-8 border-l-2 border-t-2 border-cyan-400/50 rounded-tl-sm" />
            <div className="absolute top-2 right-2 w-8 h-8 border-r-2 border-t-2 border-cyan-400/50 rounded-tr-sm" />
            <div className="absolute bottom-2 left-2 w-8 h-8 border-l-2 border-b-2 border-cyan-400/50 rounded-bl-sm" />
            <div className="absolute bottom-2 right-2 w-8 h-8 border-r-2 border-b-2 border-cyan-400/50 rounded-br-sm" />

            {/* Seamless indicator */}
            <motion.div
              animate={{
                scale: seamStatus === "optimized" ? [1, 1.1, 1] : 1,
                opacity: seamStatus === "optimized" ? 1 : 0.5,
              }}
              transition={{ duration: 0.5 }}
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-slate-900/90 backdrop-blur-sm rounded-full px-4 py-2 border border-cyan-400/30 flex items-center gap-2"
            >
              <Check className="w-4 h-4 text-cyan-400" />
              <span className="font-mono text-xs text-cyan-400">
                {seamStatus === "optimized" ? "SEAMLESS" : "DETECTING"}
              </span>
            </motion.div>
          </div>
        </motion.div>
      </div>

      {/* HUD Footer */}
      <div className="absolute bottom-4 left-4 right-4">
        <div className="flex items-center justify-between font-mono text-[10px]">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5 text-white/60">
              <Grid3X3 className="w-3 h-3" />
              <span>2X TILING</span>
            </div>
            <div className="flex items-center gap-1.5 text-white/60">
              <Sparkles className="w-3 h-3 text-primary" />
              <span>AI ENHANCED</span>
            </div>
          </div>
          <div className="text-white/40">
            1024 x 1024 PX
          </div>
        </div>
      </div>

      {/* Floating particles - using predefined positions */}
      {PARTICLES.map((particle, i) => (
        <motion.div
          key={i}
          className="absolute w-1 h-1 bg-primary/40 rounded-full"
          initial={{ x: particle.x, y: particle.y }}
          animate={{
            y: [particle.y, particle.animY, particle.y],
            opacity: [0.2, 0.8, 0.2],
          }}
          transition={{
            duration: 3 + i * 0.5,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
}
