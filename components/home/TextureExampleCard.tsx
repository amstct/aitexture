"use client";

import { motion } from "framer-motion";
import { Copy, Check, Sparkles } from "lucide-react";
import { useState, useCallback, useEffect } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import type { TextureExample } from "@/data/texture-examples";

interface TextureExampleCardProps {
  example: TextureExample;
  onTryPrompt: (prompt: string) => void;
  index?: number;
}

// Map category to style for API generation
const CATEGORY_TO_STYLE: Record<string, "wood" | "stone" | "concrete" | "brick" | "fabric" | "marble" | "metal" | "abstract"> = {
  wood: "wood",
  concrete: "concrete",
  brick: "brick",
  fabric: "fabric",
  stone: "stone",
};

export default function TextureExampleCard({
  example,
  onTryPrompt,
  index = 0,
}: TextureExampleCardProps) {
  const t = useTranslations("Landing.TextureExamples");
  const [copied, setCopied] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [generatedImageUrl, setGeneratedImageUrl] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  // Generate image when static image fails to load
  useEffect(() => {
    if (imageError && !generatedImageUrl && !isGenerating) {
      const generateExampleImage = async () => {
        setIsGenerating(true);
        try {
          const style = CATEGORY_TO_STYLE[example.category] || "abstract";
          const response = await fetch("/api/texture/generate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              prompt: example.prompt,
              style,
              resolution: "1k",
              options: { saveToR2: false }, // Return base64 directly
            }),
          });

          if (response.ok) {
            const data = await response.json();
            if (data.success && data.data?.imageUrl) {
              setGeneratedImageUrl(data.data.imageUrl);
            }
          }
        } catch (error) {
          console.error("Failed to generate example image:", error);
        } finally {
          setIsGenerating(false);
        }
      };

      generateExampleImage();
    }
  }, [imageError, generatedImageUrl, isGenerating, example.prompt, example.category]);

  const handleCopyPrompt = useCallback(() => {
    navigator.clipboard.writeText(example.prompt);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [example.prompt]);

  const handleTry = () => {
    onTryPrompt(example.prompt);
  };

  return (
    <motion.div
      className="group relative bg-slate-900/60 dark:bg-slate-800/60 backdrop-blur-xl rounded-xl border border-white/10 dark:border-white/5 overflow-hidden hover:scale-[1.02] sm:hover:scale-105 hover:border-indigo-500/30 dark:hover:border-indigo-400/30 transition-all duration-300 shadow-lg hover:shadow-xl hover:shadow-indigo-500/10"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
    >
      {/* Image / Placeholder */}
      <div className="relative aspect-square overflow-hidden">
        {(generatedImageUrl || (example.imageUrl && !imageError)) ? (
          <Image
            src={generatedImageUrl || example.imageUrl}
            alt={example.title}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-110"
            sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, 25vw"
            onError={() => {
              if (!imageError) setImageError(true);
            }}
          />
        ) : (
          <div className="absolute inset-0">
            {/* Gradient background */}
            <div className={`absolute inset-0 bg-gradient-to-br ${example.color || "from-slate-700 to-slate-800"} transition-transform duration-500 group-hover:scale-110`} />

            {/* Pattern overlay */}
            <div
              className="absolute inset-0 opacity-20 dark:opacity-10"
              style={{
                backgroundImage: `
                  linear-gradient(to right, rgba(255,255,255,0.05) 1px, transparent 1px),
                  linear-gradient(to bottom, rgba(255,255,255,0.05) 1px, transparent 1px)
                `,
                backgroundSize: "20px 20px",
              }}
            />

            {/* Shimmer effect */}
            <motion.div
              className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"
              animate={{
                x: ["-100%", "100%"],
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                repeatDelay: 2,
                ease: "linear",
              }}
            />
          </div>
        )}

        {/* Hover overlay with prompt */}
        <motion.div
          className="absolute inset-0 bg-black/80 dark:bg-black/90 backdrop-blur-sm flex flex-col items-center justify-center p-3 sm:p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: isHovered ? 1 : 0 }}
          transition={{ duration: 0.2 }}
        >
          <motion.div
            initial={{ y: 10 }}
            animate={{ y: isHovered ? 0 : 10 }}
            transition={{ duration: 0.2 }}
            className="w-full"
          >
            <p className="text-[10px] sm:text-xs text-white/80 dark:text-white/70 text-center line-clamp-4 mb-2 sm:mb-3 font-mono leading-relaxed">
              {example.prompt}
            </p>
            <div className="flex gap-1.5 sm:gap-2 justify-center">
              <motion.button
                onClick={handleCopyPrompt}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-2 sm:px-3 py-1 sm:py-1.5 bg-white/10 hover:bg-white/20 dark:bg-white/5 dark:hover:bg-white/10 rounded-lg text-[10px] sm:text-xs text-white/90 flex items-center gap-1 sm:gap-1.5 transition-colors"
              >
                {copied ? (
                  <>
                    <Check className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-green-400" />
                    <span className="hidden xs:inline">{t("copied")}</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                    <span className="hidden xs:inline">{t("copyPrompt")}</span>
                  </>
                )}
              </motion.button>
              <motion.button
                onClick={handleTry}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-2 sm:px-3 py-1 sm:py-1.5 bg-indigo-500/80 hover:bg-indigo-500 dark:bg-indigo-600/80 dark:hover:bg-indigo-600 rounded-lg text-[10px] sm:text-xs text-white flex items-center gap-1 sm:gap-1.5 transition-colors shadow-lg shadow-indigo-500/30"
              >
                <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                <span className="hidden xs:inline">{t("tryPrompt")}</span>
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      </div>

      {/* Card footer */}
      <div className="p-2.5 sm:p-3 bg-black/20 dark:bg-black/30 border-t border-white/5 dark:border-white/10">
        <p className="text-xs sm:text-sm font-medium text-white/90 dark:text-white/80 text-center truncate">
          {example.title}
        </p>
        <p className="text-[10px] sm:text-xs text-white/50 dark:text-white/40 text-center capitalize mt-0.5">
          {example.category}
        </p>
      </div>

      {/* Category badge */}
      <div className="absolute top-1.5 sm:top-2 right-1.5 sm:right-2 px-1.5 sm:px-2 py-0.5 bg-black/50 dark:bg-black/70 backdrop-blur-sm rounded-full text-[8px] sm:text-[10px] text-white/70 dark:text-white/60 capitalize border border-white/10 dark:border-white/5">
        {example.category}
      </div>

      {/* Glow effect on hover */}
      <motion.div
        className="absolute inset-0 rounded-xl bg-gradient-to-br from-indigo-500/0 to-purple-500/0 dark:from-indigo-400/0 dark:to-purple-400/0 pointer-events-none"
        animate={{
          background: isHovered
            ? "linear-gradient(to bottom right, rgba(99,102,241,0.1), rgba(168,85,247,0.1))"
            : "transparent",
        }}
        transition={{ duration: 0.3 }}
      />
    </motion.div>
  );
}
