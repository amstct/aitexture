"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Wand2, Loader2, Sparkles, Copy, Check, X, Download, AlertCircle } from "lucide-react";
import { useState, useEffect, useCallback } from "react";
import { useTranslations } from "next-intl";
import { useTextureGeneration } from "@/hooks/useTextureGeneration";
import type { TextureStyle } from "@/lib/openrouter";
import Image from "next/image";

const GENERATION_STAGES = [
  { id: "prompt", label: "Analyzing Prompt", icon: "📝" },
  { id: "encode", label: "Encoding Context", icon: "🧠" },
  { id: "generate", label: "Generating Texture", icon: "✨" },
  { id: "enhance", label: "Enhancing Details", icon: "💎" },
  { id: "seamless", label: "Making Seamless", icon: "🔗" },
];

const QUICK_PROMPTS: Array<{
  label: string;
  prompt: string;
  style: TextureStyle;
  color: string;
}> = [
  { label: "Oak Wood", prompt: "matte oak wood texture, even lighting, sharp details", style: "wood", color: "from-amber-700 to-amber-800" },
  { label: "Marble", prompt: "white marble with gold veins, intricate details", style: "marble", color: "from-slate-200 to-slate-300" },
  { label: "Concrete", prompt: "raw gray concrete texture, subtle surface variations", style: "concrete", color: "from-gray-500 to-gray-600" },
  { label: "Brick", prompt: "burnt clay brick wall texture, even lighting", style: "brick", color: "from-red-700 to-red-800" },
];

interface HeroTextureGeneratorProps {
  className?: string;
  externalPrompt?: string;
}

export default function HeroTextureGenerator({
  className = "",
  externalPrompt = "",
}: HeroTextureGeneratorProps) {
  const t = useTranslations("Landing.HeroGenerator");
  const [prompt, setPrompt] = useState("");
  const [copied, setCopied] = useState(false);

  // Use texture generation hook
  const {
    generate,
    cancel,
    reset,
    isGenerating,
    progress,
    stage,
    currentStage,
    error,
    result,
  } = useTextureGeneration({
    onSuccess: (result) => {
      console.log("Texture generated successfully:", result);
    },
    onError: (error) => {
      console.error("Texture generation failed:", error);
    },
  });

  // Get selected quick prompt info
  const selectedQuickPrompt = QUICK_PROMPTS.find((qp) => qp.prompt === prompt);

  // Handle external prompt from TextureExamples
  useEffect(() => {
    if (externalPrompt) {
      setPrompt(externalPrompt);
      // Scroll the generator into view
      document.getElementById("hero-generator")?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }
  }, [externalPrompt]);

  // Handle custom event for filling prompt
  useEffect(() => {
    const handleFillPrompt = (event: Event) => {
      const customEvent = event as CustomEvent<{ prompt: string }>;
      setPrompt(customEvent.detail.prompt);
      document.getElementById("hero-generator")?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    };

    window.addEventListener("fillPrompt", handleFillPrompt);
    return () => window.removeEventListener("fillPrompt", handleFillPrompt);
  }, []);

  const handleGenerate = async () => {
    if (!prompt.trim() || isGenerating) return;

    const style = selectedQuickPrompt?.style || "abstract";

    await generate({
      prompt,
      style,
      resolution: "1k",
    });
  };

  const handleQuickPrompt = (quickPrompt: string) => {
    setPrompt(quickPrompt);
  };

  const handleCopyPrompt = useCallback(() => {
    navigator.clipboard.writeText(prompt);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [prompt]);

  const handleDownload = useCallback(() => {
    if (!result?.imageUrl) return;

    // Create a temporary anchor element to trigger download
    const link = document.createElement("a");
    link.href = result.imageUrl;
    link.download = `texture-${result.metadata.style}-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, [result]);

  const handleReset = () => {
    reset();
    setPrompt("");
  };

  // Determine if we should show an actual image
  const hasResultImage = result?.imageUrl && !result.imageUrl.startsWith("data:");
  const isDataUrl = result?.imageUrl?.startsWith("data:");

  return (
    <div
      id="hero-generator"
      className={`w-full max-w-7xl mx-auto mt-6 sm:mt-8 ${className}`}
    >
      <motion.div
        className="relative w-full"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        {/* Two-column layout: Input on left, Image on right */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 items-start">
          {/* Left Column: Input Controls */}
          <div className="space-y-4">
            {/* Prompt Input */}
            <div>
              <div className="relative">
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder={t("promptPlaceholder")}
                  rows={3}
                  disabled={isGenerating}
                  className="w-full px-5 py-4 bg-white/80 dark:bg-white/5 backdrop-blur-sm rounded-xl border border-gray-300/50 dark:border-white/10 text-gray-900 dark:text-white placeholder:text-gray-500 dark:placeholder:text-white/40 resize-none focus:outline-none focus:border-amber-400/50 focus:ring-2 focus:ring-amber-400/20 transition-all disabled:opacity-50 text-base md:text-lg font-medium"
                />
                {prompt && !isGenerating && !result && (
                  <motion.button
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    onClick={handleCopyPrompt}
                    className="absolute top-3 right-3 p-2 rounded-lg bg-white/10 hover:bg-white/20 dark:bg-white/5 dark:hover:bg-white/10 transition-colors"
                    title={copied ? t("copied") : t("copyPrompt")}
                  >
                    {copied ? (
                      <Check className="w-4 h-4 text-green-400" />
                    ) : (
                      <Copy className="w-4 h-4 text-gray-600 dark:text-white/60" />
                    )}
                  </motion.button>
                )}
              </div>
            </div>

            {/* Quick Prompts */}
            <div className="flex flex-wrap gap-2">
              {QUICK_PROMPTS.map((qp) => (
                <motion.button
                  key={qp.label}
                  onClick={() => handleQuickPrompt(qp.prompt)}
                  disabled={isGenerating}
                  whileHover={{ scale: isGenerating ? 1 : 1.05 }}
                  whileTap={{ scale: isGenerating ? 1 : 0.95 }}
                  className={`px-4 py-2 rounded-lg text-sm md:text-base font-medium transition-all ${
                    prompt === qp.prompt
                      ? "bg-amber-500/30 text-amber-700 dark:text-amber-300 border border-amber-400/50"
                      : "bg-gray-100 dark:bg-white/5 text-gray-700 dark:text-white/60 border border-gray-300/50 dark:border-white/10 hover:border-amber-400/50 dark:hover:border-white/20"
                  } disabled:opacity-50 disabled:cursor-not-allowed`}
                >
                  <span className="flex items-center gap-1.5">
                    <span className={`w-2 h-2 rounded-full bg-gradient-to-br ${qp.color}`} />
                    {qp.label}
                  </span>
                </motion.button>
              ))}
            </div>

            {/* Generate Button - More Prominent */}
            <div className="flex gap-2">
              <motion.button
                onClick={handleGenerate}
                disabled={isGenerating || !prompt.trim()}
                whileHover={{ scale: isGenerating || !prompt.trim() ? 1 : 1.02 }}
                whileTap={{ scale: isGenerating || !prompt.trim() ? 1 : 0.98 }}
                className="flex-1 py-5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white font-semibold rounded-xl flex items-center justify-center gap-3 shadow-lg shadow-amber-500/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed text-base md:text-lg"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    {t("generating")}
                  </>
                ) : result ? (
                  <>
                    <Wand2 className="w-5 h-5" />
                    Generate New
                  </>
                ) : (
                  <>
                    <Wand2 className="w-5 h-5" />
                    {t("generateButton")}
                  </>
                )}
              </motion.button>

              {isGenerating && (
                <motion.button
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  onClick={cancel}
                  className="px-4 py-4 bg-red-500/20 hover:bg-red-500/30 border border-red-400/30 rounded-xl flex items-center justify-center text-red-300 transition-all"
                >
                  <X className="w-5 h-5" />
                </motion.button>
              )}
            </div>
          </div>

          {/* Right Column: Image Preview */}
          <div className="relative">
            <motion.div
              className="relative w-full aspect-square rounded-xl overflow-hidden border border-gray-300/50 dark:border-white/10 bg-white/80 dark:bg-white/5 backdrop-blur-sm"
              animate={{
                borderColor: isGenerating
                  ? ["rgba(251,191,36,0.3)", "rgba(251,191,36,0.6)", "rgba(251,191,36,0.3)"]
                  : error
                  ? "rgba(239,68,68,0.3)"
                  : result
                  ? "rgba(34,197,94,0.3)"
                  : "rgba(156,163,175,0.3)",
              }}
              transition={{ duration: 2, repeat: isGenerating ? Infinity : 0 }}
            >
              <AnimatePresence mode="wait">
                {!isGenerating && !result && !error ? (
                  <motion.div
                    key="idle"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 flex flex-col items-center justify-center p-8"
                  >
                    <motion.div
                      animate={{
                        scale: [1, 1.1, 1],
                        rotate: [0, 5, -5, 0],
                      }}
                      transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                    >
                      <Sparkles className="w-16 h-16 text-amber-400 mb-4" />
                    </motion.div>
                    <p className="font-mono text-sm md:text-base uppercase tracking-widest text-gray-600 dark:text-white/60 text-center">
                      {t("readyToGenerate")}
                    </p>
                  </motion.div>
                ) : isGenerating ? (
                  <motion.div
                    key="generating"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 flex flex-col items-center justify-center p-8"
                  >
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                      className="w-20 h-20 mb-4 relative"
                    >
                      <div className="absolute inset-0 border-4 border-amber-400/20 border-t-amber-400 rounded-full" />
                      <div className="absolute inset-2 border-2 border-indigo-400/20 border-b-indigo-400 rounded-full" />
                    </motion.div>
                    <p className="font-mono text-base md:text-lg uppercase tracking-widest text-amber-600 dark:text-amber-400 text-center mb-2">
                      {currentStage.label}
                    </p>
                    <motion.p
                      key={stage}
                      initial={{ scale: 0.5, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="text-3xl"
                    >
                      {GENERATION_STAGES[stage]?.icon || "✨"}
                    </motion.p>

                    {/* Stage indicators */}
                    <div className="flex gap-2 mt-6">
                      {GENERATION_STAGES.map((_, index) => (
                        <motion.div
                          key={index}
                          initial={{ scale: 0.8, opacity: 0.3 }}
                          animate={{
                            scale: index === stage ? 1.3 : 1,
                            opacity: index <= stage ? 1 : 0.3,
                            backgroundColor: index <= stage ? "#f59e0b" : "#374151",
                          }}
                          transition={{ duration: 0.3 }}
                          className="w-2 h-2 rounded-full"
                        />
                      ))}
                    </div>

                    {/* Progress percentage */}
                    <p className="font-mono text-sm md:text-base text-gray-500 dark:text-white/40 mt-4">
                      {progress}%
                    </p>
                  </motion.div>
                ) : error ? (
                  <motion.div
                    key="error"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 flex flex-col items-center justify-center p-8"
                  >
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: "spring", stiffness: 200, damping: 15 }}
                      className="text-center"
                    >
                      <div className="w-20 h-20 mx-auto rounded-full bg-red-500/20 flex items-center justify-center mb-4">
                        <AlertCircle className="w-10 h-10 text-red-400" />
                      </div>
                      <p className="font-mono text-sm text-red-400 mb-2">
                        Generation Failed
                      </p>
                      <p className="text-xs text-white/60 text-center max-w-[200px]">
                        {error}
                      </p>
                      <motion.button
                        onClick={handleReset}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="mt-4 px-4 py-2 bg-red-500/20 hover:bg-red-500/30 border border-red-500/30 rounded-lg text-xs text-red-300 transition-colors"
                      >
                        Try Again
                      </motion.button>
                    </motion.div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="result"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="absolute inset-0"
                  >
                    {/* Result display */}
                    {hasResultImage ? (
                      <Image
                        src={result.imageUrl}
                        alt="Generated texture"
                        fill
                        className="object-cover"
                        sizes="(max-width: 1024px) 100vw, 50vw"
                      />
                    ) : isDataUrl && result ? (
                      <div className="absolute inset-0 flex items-center justify-center p-3">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={result.imageUrl}
                          alt="Generated texture"
                          className="w-full h-full object-contain rounded-lg"
                        />
                      </div>
                    ) : null}

                    {/* Action buttons */}
                    <div className="absolute bottom-3 right-3 flex gap-2">
                      <motion.button
                        onClick={handleDownload}
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        className="p-2 rounded-lg bg-white/10 hover:bg-white/20 dark:bg-white/5 dark:hover:bg-white/10 transition-colors backdrop-blur-sm"
                        title="Download"
                      >
                        <Download className="w-4 h-4 text-white/80" />
                      </motion.button>
                      <motion.button
                        onClick={handleReset}
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        className="p-2 rounded-lg bg-white/10 hover:bg-white/20 dark:bg-white/5 dark:hover:bg-white/10 transition-colors backdrop-blur-sm"
                        title="Generate new"
                      >
                        <X className="w-4 h-4 text-white/80" />
                      </motion.button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
