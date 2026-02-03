"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Wand2, Sparkles, Type, Image as ImageIcon, Loader2 } from "lucide-react";
import { useState, useEffect } from "react";

const examplePrompts = [
  "Weathered oak wood with dark grain",
  "Marble surface with gold veins",
  "Industrial concrete with subtle cracks",
];

const generationStages = [
  { id: "prompt", label: "Analyzing Prompt", icon: "📝" },
  { id: "encode", label: "Encoding Context", icon: "🧠" },
  { id: "generate", label: "Generating Texture", icon: "✨" },
  { id: "enhance", label: "Enhancing Details", icon: "💎" },
  { id: "seamless", label: "Making Seamless", icon: "🔗" },
];

// Predefined particle positions to avoid hydration mismatch
const PARTICLES = [
  { x: "10%", y: "20%", animY: "-15%", animX: "5%", duration: 4 },
  { x: "85%", y: "15%", animY: "25%", animX: "-5%", duration: 5 },
  { x: "30%", y: "70%", animY: "-20%", animX: "10%", duration: 4.5 },
  { x: "75%", y: "60%", animY: "30%", animX: "-8%", duration: 6 },
  { x: "50%", y: "40%", animY: "-25%", animX: "3%", duration: 5.5 },
  { x: "20%", y: "85%", animY: "20%", animX: "7%", duration: 4.8 },
  { x: "90%", y: "50%", animY: "-18%", animX: "-6%", duration: 5.2 },
  { x: "60%", y: "25%", animY: "22%", animX: "-4%", duration: 5.8 },
];

export default function AIGenerationVisualization() {
  const [currentStage, setCurrentStage] = useState(0);
  const [isGenerating, setIsGenerating] = useState(false);
  const [promptIndex, setPromptIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      if (isGenerating) {
        setCurrentStage((prev) => (prev + 1) % generationStages.length);
      }
    }, 1500);
    return () => clearInterval(interval);
  }, [isGenerating]);

  const startGeneration = () => {
    setIsGenerating(true);
    setCurrentStage(0);
    setTimeout(() => {
      setIsGenerating(false);
      setPromptIndex((prev) => (prev + 1) % examplePrompts.length);
    }, 8000);
  };

  return (
    <div className="relative w-full h-full min-h-[400px] bg-gradient-to-br from-slate-900 via-amber-950 to-slate-900 rounded-2xl overflow-hidden border border-white/10">
      {/* Background ambient glow */}
      <div className="absolute inset-0 bg-amber-500/5 blur-[100px]" />

      {/* Animated particles - using predefined positions */}
      {PARTICLES.map((particle, i) => (
        <motion.div
          key={i}
          className="absolute w-1 h-1 bg-amber-400/30 rounded-full"
          initial={{ x: particle.x, y: particle.y }}
          animate={{
            x: [particle.x, `calc(${particle.x} + ${particle.animX})`, particle.x],
            y: [particle.y, particle.animY, particle.y],
            opacity: [0.1, 0.5, 0.1],
            scale: [1, 1.5, 1],
          }}
          transition={{
            duration: particle.duration,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}

      {/* HUD Header */}
      <div className="absolute top-4 left-4 right-4 flex items-center justify-between z-10">
        <div className="flex items-center gap-2">
          <Wand2 className="w-4 h-4 text-amber-400" />
          <span className="font-mono text-[10px] uppercase tracking-widest text-white/60">
            AI Texture Generation
          </span>
        </div>
        <div className="flex items-center gap-4 font-mono text-[10px] text-white/60">
          <span>MODEL: FLUX-PRO</span>
          <span>QUALITY: HIGH</span>
        </div>
      </div>

      {/* Main Content */}
      <div className="absolute inset-0 flex flex-col items-center justify-center p-8 pt-20 pb-24">
        {/* Prompt Input Display */}
        <motion.div
          className="w-full max-w-lg mb-6 p-4 bg-black/30 backdrop-blur-xl rounded-lg border border-amber-400/20"
          animate={{
            borderColor: isGenerating ? ["rgba(251,191,36,0.2)", "rgba(251,191,36,0.5)", "rgba(251,191,36,0.2)"] : "rgba(251,191,36,0.2)",
          }}
          transition={{ duration: 2, repeat: isGenerating ? Infinity : 0 }}
        >
          <div className="flex items-center gap-2 mb-2">
            <Type className="w-4 h-4 text-amber-400" />
            <span className="font-mono text-[10px] uppercase tracking-widest text-white/60">
              Prompt
            </span>
          </div>
          <p className="text-white/80 text-sm">
            {isGenerating ? (
              <span className="flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-amber-400" />
                {examplePrompts[promptIndex]}
              </span>
            ) : (
              examplePrompts[promptIndex]
            )}
          </p>
        </motion.div>

        {/* Generation Preview */}
        <div className="relative w-full max-w-sm aspect-square">
          {/* Outer ring */}
          <motion.div
            className="absolute inset-0 rounded-full border border-amber-400/20"
            animate={isGenerating ? { rotate: 360 } : {}}
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          />

          {/* Middle ring */}
          <motion.div
            className="absolute inset-4 rounded-full border border-dashed border-amber-400/30"
            animate={isGenerating ? { rotate: -360 } : {}}
            transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
          />

          {/* Inner content */}
          <div className="absolute inset-8 rounded-full bg-black/40 backdrop-blur-xl border border-amber-400/10 overflow-hidden flex items-center justify-center">
            <AnimatePresence mode="wait">
              {!isGenerating ? (
                <motion.div
                  key="idle"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="text-center p-6"
                >
                  <Sparkles className="w-12 h-12 text-amber-400 mx-auto mb-3" />
                  <p className="font-mono text-[10px] uppercase tracking-widest text-white/60">
                    Ready to Generate
                  </p>
                </motion.div>
              ) : (
                <motion.div
                  key="generating"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-center p-6"
                >
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                    className="w-16 h-16 mx-auto mb-3 relative"
                  >
                    <div className="absolute inset-0 border-4 border-amber-400/20 border-t-amber-400 rounded-full" />
                  </motion.div>
                  <p className="font-mono text-[10px] uppercase tracking-widest text-amber-400">
                    {generationStages[currentStage].label}
                  </p>
                  <p className="text-2xl mt-1">
                    {generationStages[currentStage].icon}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Texture preview (appears when done) */}
            {!isGenerating && currentStage > 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="absolute inset-0 bg-gradient-to-br from-amber-900/40 to-amber-800/20"
              />
            )}
          </div>

          {/* Stage indicators */}
          {isGenerating && (
            <div className="absolute -bottom-16 left-0 right-0 flex justify-center gap-2">
              {generationStages.map((stage, index) => (
                <motion.div
                  key={stage.id}
                  initial={{ scale: 0.8, opacity: 0.3 }}
                  animate={{
                    scale: index === currentStage ? 1.2 : 1,
                    opacity: index <= currentStage ? 1 : 0.3,
                    backgroundColor: index <= currentStage ? "#f59e0b" : "#374151",
                  }}
                  transition={{ duration: 0.3 }}
                  className="w-2 h-2 rounded-full"
                />
              ))}
            </div>
          )}
        </div>

        {/* Generate Button */}
        <motion.button
          onClick={startGeneration}
          disabled={isGenerating}
          whileHover={{ scale: isGenerating ? 1 : 1.05 }}
          whileTap={{ scale: isGenerating ? 1 : 0.95 }}
          className="mt-20 px-8 py-3 bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/30 rounded-lg flex items-center gap-2 font-mono text-[10px] uppercase tracking-wider text-amber-300 transition-colors disabled:opacity-50"
        >
          {isGenerating ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Generating...
            </>
          ) : (
            <>
              <Wand2 className="w-4 h-4" />
              Generate Texture
            </>
          )}
        </motion.button>
      </div>

      {/* Status Bar */}
      <div className="absolute bottom-4 left-4 right-4">
        <div className="flex items-center justify-between font-mono text-[10px]">
          <div className="flex items-center gap-4 text-white/60">
            <div className="flex items-center gap-1.5">
              <Sparkles className="w-3 h-3 text-amber-400" />
              <span>AI POWERED</span>
            </div>
            <div className="flex items-center gap-1.5">
              <ImageIcon className="w-3 h-3" />
              <span>TEXT TO TEXTURE</span>
            </div>
          </div>
          <div className={`flex items-center gap-1.5 ${isGenerating ? "text-amber-400" : "text-green-400"}`}>
            <div className={`w-1.5 h-1.5 rounded-full ${isGenerating ? "bg-amber-400 animate-ping" : "bg-green-400 animate-pulse"}`} />
            {isGenerating ? "PROCESSING" : "READY"}
          </div>
        </div>
      </div>
    </div>
  );
}
