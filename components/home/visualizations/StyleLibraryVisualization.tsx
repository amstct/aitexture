"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Palette, ChevronRight, Sparkles } from "lucide-react";
import { useState } from "react";

const styleCategories = [
  {
    id: "natural",
    name: "Natural",
    icon: "🌿",
    styles: [
      { name: "Oak Wood", color: "#8B7355", pattern: "wood" },
      { name: "Marble", color: "#E8E4E0", pattern: "marble" },
      { name: "Stone", color: "#808080", pattern: "stone" },
    ],
  },
  {
    id: "manmade",
    name: "Industrial",
    icon: "🏭",
    styles: [
      { name: "Brick", color: "#8B4513", pattern: "brick" },
      { name: "Metal", color: "#708090", pattern: "metal" },
      { name: "Concrete", color: "#9C9C9C", pattern: "concrete" },
    ],
  },
  {
    id: "abstract",
    name: "Abstract",
    icon: "✨",
    styles: [
      { name: "Gradient", color: "#6366F1", pattern: "gradient" },
      { name: "Geometric", color: "#EC4899", pattern: "geometric" },
      { name: "Nebula", color: "#8B5CF6", pattern: "nebula" },
    ],
  },
];

const getPatternSvg = (pattern: string, color: string) => {
  const patterns: Record<string, React.ReactNode> = {
    wood: (
      <g>
        <rect width="100%" height="100%" fill={color} />
        <path d="M10,0 Q25,15 40,0" stroke="rgba(0,0,0,0.2)" strokeWidth="1" fill="none" />
        <path d="M60,0 Q75,15 90,0" stroke="rgba(0,0,0,0.2)" strokeWidth="1" fill="none" />
        <path d="M0,50 Q25,65 50,50" stroke="rgba(0,0,0,0.2)" strokeWidth="1" fill="none" />
        <path d="M50,50 Q75,65 100,50" stroke="rgba(0,0,0,0.2)" strokeWidth="1" fill="none" />
      </g>
    ),
    marble: (
      <g>
        <rect width="100%" height="100%" fill={color} />
        <ellipse
          cx="30%"
          cy="40%"
          rx="25%"
          ry="15%"
          fill="rgba(0,0,0,0.05)"
        />
        <ellipse
          cx="70%"
          cy="60%"
          rx="20%"
          ry="30%"
          fill="rgba(0,0,0,0.03)"
        />
        <path
          d="M0,30 Q50,40 100,30"
          stroke="rgba(0,0,0,0.1)"
          fill="none"
        />
      </g>
    ),
    stone: (
      <g>
        <rect width="100%" height="100%" fill={color} />
        <polygon points="20,20 35,15 40,30 25,35" fill="rgba(0,0,0,0.15)" />
        <polygon points="60,10 80,5 85,25 65,30" fill="rgba(0,0,0,0.1)" />
        <polygon points="45,60 70,55 75,80 50,85" fill="rgba(0,0,0,0.12)" />
      </g>
    ),
    brick: (
      <g>
        <rect width="100%" height="100%" fill="#A0522D" />
        <rect x="2" y="2" width="44" height="20" fill={color} rx="2" />
        <rect x="52" y="2" width="44" height="20" fill={color} rx="2" />
        <rect x="26" y="26" width="44" height="20" fill={color} rx="2" />
        <rect x="2" y="50" width="44" height="20" fill={color} rx="2" />
        <rect x="52" y="50" width="44" height="20" fill={color} rx="2" />
        <rect x="26" y="74" width="44" height="20" fill={color} rx="2" />
      </g>
    ),
    metal: (
      <g>
        <defs>
          <linearGradient id="metalGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={color} />
            <stop offset="50%" stopColor="#D0D0D0" />
            <stop offset="100%" stopColor={color} />
          </linearGradient>
        </defs>
        <rect width="100%" height="100%" fill="url(#metalGrad)" />
        <line x1="0" y1="33" x2="100" y2="33" stroke="rgba(255,255,255,0.3)" strokeWidth="0.5" />
        <line x1="0" y1="66" x2="100" y2="66" stroke="rgba(255,255,255,0.3)" strokeWidth="0.5" />
      </g>
    ),
    concrete: (
      <g>
        <rect width="100%" height="100%" fill={color} />
        <circle cx="25" cy="25" r="3" fill="rgba(0,0,0,0.1)" />
        <circle cx="75" cy="40" r="4" fill="rgba(0,0,0,0.08)" />
        <circle cx="45" cy="70" r="2" fill="rgba(0,0,0,0.12)" />
        <circle cx="80" cy="80" r="3" fill="rgba(0,0,0,0.1)" />
        <circle cx="20" cy="60" r="2" fill="rgba(0,0,0,0.09)" />
      </g>
    ),
    gradient: (
      <g>
        <defs>
          <linearGradient id="gradGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#6366F1" />
            <stop offset="100%" stopColor="#EC4899" />
          </linearGradient>
        </defs>
        <rect width="100%" height="100%" fill="url(#gradGrad)" />
      </g>
    ),
    geometric: (
      <g>
        <rect width="100%" height="100%" fill="#1a1a2e" />
        <polygon points="50,10 90,90 10,90" fill={color} opacity="0.8" />
        <polygon points="50,90 10,10 90,10" fill={color} opacity="0.6" />
      </g>
    ),
    nebula: (
      <g>
        <rect width="100%" height="100%" fill="#0f0f23" />
        <circle cx="30" cy="40" r="25" fill={color} opacity="0.4" />
        <circle cx="70" cy="60" r="30" fill="#A78BFA" opacity="0.3" />
        <circle cx="50" cy="50" r="20" fill="#C084FC" opacity="0.5" />
      </g>
    ),
  };
  return patterns[pattern] || <rect width="100%" height="100%" fill={color} />;
};

export default function StyleLibraryVisualization() {
  const [activeCategory, setActiveCategory] = useState(0);
  const [hoveredStyle, setHoveredStyle] = useState<number | null>(null);

  return (
    <div className="relative w-full h-full min-h-[400px] bg-gradient-to-br from-slate-900 via-purple-950 to-slate-900 rounded-2xl overflow-hidden border border-white/10">
      {/* Background ambient glow */}
      <div className="absolute inset-0 bg-purple-500/5 blur-[100px]" />

      {/* HUD Header */}
      <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Palette className="w-4 h-4 text-purple-400" />
          <span className="font-mono text-[10px] uppercase tracking-widest text-white/60">
            Style Library
          </span>
        </div>
        <div className="flex items-center gap-4 font-mono text-[10px] text-white/60">
          <span>50+ STYLES</span>
          <span>3 CATEGORIES</span>
        </div>
      </div>

      {/* Main Content */}
      <div className="absolute inset-0 flex pt-16 pb-16">
        {/* Left Category Panel */}
        <div className="w-1/3 p-4 border-r border-white/5">
          <div className="space-y-2">
            {styleCategories.map((category, index) => (
              <motion.button
                key={category.id}
                onClick={() => setActiveCategory(index)}
                whileHover={{ x: 4 }}
                className={`w-full p-3 rounded-lg text-left transition-all ${
                  activeCategory === index
                    ? "bg-purple-500/20 border border-purple-400/30"
                    : "bg-white/5 border border-transparent hover:border-white/10"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{category.icon}</span>
                    <span className="font-mono text-[10px] uppercase text-white/80">
                      {category.name}
                    </span>
                  </div>
                  <ChevronRight
                    className={`w-4 h-4 transition-transform ${
                      activeCategory === index ? "rotate-90 text-purple-400" : "text-white/30"
                    }`}
                  />
                </div>
              </motion.button>
            ))}
          </div>
        </div>

        {/* Right Style Grid */}
        <div className="flex-1 p-6">
          <motion.div
            key={activeCategory}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            <h3 className="font-mono text-[10px] uppercase tracking-widest text-white/60 mb-4">
              {styleCategories[activeCategory].name} Textures
            </h3>

            <div className="grid grid-cols-3 gap-4">
              {styleCategories[activeCategory].styles.map((style, index) => (
                <motion.div
                  key={style.name}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.1 }}
                  onHoverStart={() => setHoveredStyle(index)}
                  onHoverEnd={() => setHoveredStyle(null)}
                  whileHover={{ y: -4 }}
                  className="relative group cursor-pointer"
                >
                  <div className="relative aspect-square rounded-lg overflow-hidden border border-white/10 bg-slate-800/50">
                    <svg
                      className="w-full h-full"
                      viewBox="0 0 100 100"
                      style={{ filter: hoveredStyle === index ? "brightness(1.1)" : "" }}
                    >
                      {getPatternSvg(style.pattern, style.color)}
                    </svg>

                    {/* Hover overlay */}
                    <motion.div
                      className="absolute inset-0 bg-purple-500/20 backdrop-blur-sm flex items-center justify-center"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: hoveredStyle === index ? 1 : 0 }}
                    >
                      <Sparkles className="w-6 h-6 text-white" />
                    </motion.div>

                    {/* Selected indicator */}
                    {hoveredStyle === index && (
                      <motion.div
                        layoutId="selectedStyle"
                        className="absolute inset-0 border-2 border-purple-400 rounded-lg"
                        transition={{ type: "spring", stiffness: 300, damping: 30 }}
                      />
                    )}
                  </div>

                  <p className="mt-2 text-center font-mono text-[10px] text-white/80">
                    {style.name}
                  </p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Status Bar */}
      <div className="absolute bottom-4 left-4 right-4">
        <div className="flex items-center justify-between font-mono text-[10px]">
          <div className="flex items-center gap-4 text-white/60">
            <span>SELECTED: {styleCategories[activeCategory].styles[0].name}</span>
          </div>
          <div className="text-purple-400 flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 bg-purple-400 rounded-full animate-pulse" />
            LIBRARY ACTIVE
          </div>
        </div>
      </div>
    </div>
  );
}
