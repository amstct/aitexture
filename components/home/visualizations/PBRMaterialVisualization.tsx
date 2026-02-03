"use client";

import { motion } from "framer-motion";
import { Layers, Download, Eye } from "lucide-react";
import { useState } from "react";

const pbrMaps = [
  {
    id: "albedo",
    name: "Albedo",
    color: "#D4A574",
    description: "Base Color",
    pattern: (
      <rect width="100%" height="100%" fill="#D4A574">
        <circle cx="30%" cy="30%" r="15%" fill="#C49464" opacity="0.8" />
        <circle cx="70%" cy="60%" r="20%" fill="#E4B584" opacity="0.6" />
      </rect>
    ),
  },
  {
    id: "normal",
    name: "Normal",
    color: "#8080FF",
    description: "Surface Detail",
    pattern: (
      <rect width="100%" height="100%" fill="#8080FF">
        <ellipse
          cx="40%"
          cy="40%"
          rx="20%"
          ry="15%"
          fill="#6060FF"
          opacity="0.7"
        />
        <ellipse
          cx="60%"
          cy="55%"
          rx="15%"
          ry="25%"
          fill="#A0A0FF"
          opacity="0.5"
        />
      </rect>
    ),
  },
  {
    id: "roughness",
    name: "Roughness",
    color: "#404040",
    description: "Reflectivity",
    pattern: (
      <rect width="100%" height="100%" fill="#404040">
        <circle cx="35%" cy="45%" r="18%" fill="#606060" opacity="0.8" />
        <circle cx="65%" cy="50%" r="22%" fill="#505050" opacity="0.6" />
      </rect>
    ),
  },
];

export default function PBRMaterialVisualization() {
  const [activeMap, setActiveMap] = useState(0);
  const [isGenerating, setIsGenerating] = useState(false);

  const handleMapClick = (index: number) => {
    setIsGenerating(true);
    setTimeout(() => {
      setActiveMap(index);
      setIsGenerating(false);
    }, 600);
  };

  return (
    <div className="relative w-full h-full min-h-[400px] bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 rounded-2xl overflow-hidden border border-white/10">
      {/* Background ambient glow */}
      <div className="absolute inset-0 bg-indigo-500/5 blur-[100px]" />

      {/* HUD Header */}
      <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-indigo-400" />
          <span className="font-mono text-[10px] uppercase tracking-widest text-white/60">
            PBR Material Pack
          </span>
        </div>
        <div className="flex items-center gap-4 font-mono text-[10px] text-white/60">
          <span>FORMAT: PNG</span>
          <span>SIZE: 1K</span>
        </div>
      </div>

      {/* Main Content */}
      <div className="absolute inset-0 flex items-center justify-center p-8 pt-16">
        <div className="w-full max-w-lg">
          {/* Preview Sphere */}
          <motion.div
            key={activeMap}
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.4 }}
            className="relative aspect-square max-w-[280px] mx-auto mb-6"
          >
            {/* Sphere glow */}
            <div className="absolute inset-0 bg-indigo-500/20 blur-[40px] rounded-full" />

            {/* Sphere with current map */}
            <svg
              className="w-full h-full relative z-10"
              viewBox="0 0 200 200"
              style={{
                filter: isGenerating ? "blur(4px)" : "none",
                transition: "filter 0.3s",
              }}
            >
              <defs>
                <radialGradient id="sphereGrad" cx="35%" cy="35%">
                  <stop offset="0%" stopColor="white" stopOpacity="0.3" />
                  <stop offset="100%" stopColor="black" stopOpacity="0" />
                </radialGradient>
              </defs>

              {/* Sphere base */}
              <circle
                cx="100"
                cy="100"
                r="80"
                fill={pbrMaps[activeMap].color}
              />

              {/* Pattern overlay */}
              <svg
                x="20"
                y="20"
                width="160"
                height="160"
                viewBox="0 0 100 100"
                clipPath="url(#sphereClip)"
              >
                <defs>
                  <clipPath id="sphereClip">
                    <circle cx="50" cy="50" r="40" />
                  </clipPath>
                </defs>
                <g clipPath="url(#sphereClip)">{pbrMaps[activeMap].pattern}</g>
              </svg>

              {/* Lighting overlay */}
              <circle cx="100" cy="100" r="80" fill="url(#sphereGrad)" />

              {/* Map label */}
              <text
                x="100"
                y="170"
                textAnchor="middle"
                className="fill-white font-mono text-[10px] tracking-wider"
              >
                {pbrMaps[activeMap].name.toUpperCase()}
              </text>
            </svg>

            {/* Generating overlay */}
            {isGenerating && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-12 h-12 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin" />
              </div>
            )}
          </motion.div>

          {/* Map Cards */}
          <div className="grid grid-cols-3 gap-3">
            {pbrMaps.map((map, index) => (
              <motion.button
                key={map.id}
                onClick={() => handleMapClick(index)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className={`relative p-3 rounded-lg border transition-all ${
                  activeMap === index
                    ? "bg-indigo-500/20 border-indigo-400/50"
                    : "bg-white/5 border-white/10 hover:border-white/20"
                }`}
              >
                <svg
                  className="w-full aspect-square rounded mb-2"
                  viewBox="0 0 100 100"
                >
                  <rect width="100" height="100" fill="#1a1a2e" rx="8" />
                  {map.pattern}
                </svg>

                <div className="text-center">
                  <p className="font-mono text-[10px] text-white/80">
                    {map.name}
                  </p>
                  <p className="text-[8px] text-white/40">{map.description}</p>
                </div>

                {activeMap === index && (
                  <motion.div
                    layoutId="activeIndicator"
                    className="absolute inset-0 border-2 border-indigo-400 rounded-lg pointer-events-none"
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  />
                )}
              </motion.button>
            ))}
          </div>

          {/* Download All Button */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="w-full mt-4 py-3 bg-indigo-500/20 hover:bg-indigo-500/30 border border-indigo-400/30 rounded-lg flex items-center justify-center gap-2 font-mono text-[10px] uppercase tracking-wider text-indigo-300 transition-colors"
          >
            <Download className="w-4 h-4" />
            Download PBR Pack
          </motion.button>
        </div>
      </div>

      {/* Status Bar */}
      <div className="absolute bottom-4 left-4 right-4">
        <div className="flex items-center justify-between font-mono text-[10px]">
          <div className="flex items-center gap-4 text-white/60">
            <div className="flex items-center gap-1.5">
              <Eye className="w-3 h-3 text-indigo-400" />
              <span>REAL-TIME PREVIEW</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Layers className="w-3 h-3" />
              <span>3 MAPS</span>
            </div>
          </div>
          <div className="text-green-400 flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse" />
            READY
          </div>
        </div>
      </div>
    </div>
  );
}
