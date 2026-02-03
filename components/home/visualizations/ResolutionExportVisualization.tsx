"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Download, Maximize, FileImage, Zap } from "lucide-react";
import { useState } from "react";

const resolutions = [
  { id: "1k", name: "1K", size: "1024 x 1024", badge: "FREE", color: "#22c55e" },
  { id: "2k", name: "2K", size: "2048 x 2048", badge: "PRO", color: "#3b82f6" },
  { id: "4k", name: "4K", size: "4096 x 4096", badge: "PRO", color: "#8b5cf6" },
  { id: "8k", name: "8K", size: "8192 x 8192", badge: "PREMIUM", color: "#f59e0b" },
];

const formats = [
  { id: "png", name: "PNG", desc: "Lossless", icon: "🖼️" },
  { id: "jpg", name: "JPG", desc: "Compressed", icon: "📷" },
  { id: "psd", name: "PSD", desc: "Layered", icon: "🎨" },
];

export default function ResolutionExportVisualization() {
  const [selectedRes, setSelectedRes] = useState(0);
  const [selectedFormat, setSelectedFormat] = useState("png");
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);

  const handleExport = () => {
    setIsExporting(true);
    setExportProgress(0);
    const interval = setInterval(() => {
      setExportProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsExporting(false);
          return 100;
        }
        return prev + 10;
      });
    }, 150);
  };

  return (
    <div className="relative w-full h-full min-h-[400px] bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-900 rounded-2xl overflow-hidden border border-white/10">
      {/* Background ambient glow */}
      <div className="absolute inset-0 bg-emerald-500/5 blur-[100px]" />

      {/* HUD Header */}
      <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Maximize className="w-4 h-4 text-emerald-400" />
          <span className="font-mono text-[10px] uppercase tracking-widest text-white/60">
            Resolution Export
          </span>
        </div>
        <div className="flex items-center gap-4 font-mono text-[10px] text-white/60">
          <span>FORMAT: {selectedFormat.toUpperCase()}</span>
          <span>SIZE: {resolutions[selectedRes].size}</span>
        </div>
      </div>

      {/* Main Content */}
      <div className="absolute inset-0 flex flex-col items-center justify-center p-8 pt-20 pb-16">
        {/* Resolution Selector */}
        <div className="w-full max-w-md mb-6">
          <h3 className="font-mono text-[10px] uppercase tracking-widest text-white/60 mb-3">
            Select Resolution
          </h3>
          <div className="grid grid-cols-4 gap-2">
            {resolutions.map((res, index) => (
              <motion.button
                key={res.id}
                onClick={() => setSelectedRes(index)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className={`relative p-3 rounded-lg border transition-all ${
                  selectedRes === index
                    ? "bg-emerald-500/20 border-emerald-400/50"
                    : "bg-white/5 border-white/10 hover:border-white/20"
                }`}
              >
                <div className="text-center">
                  <p className="font-mono text-lg font-bold text-white">
                    {res.name}
                  </p>
                  <div
                    className="mt-1 px-2 py-0.5 rounded text-[8px] font-bold uppercase"
                    style={{
                      backgroundColor: res.color + "30",
                      color: res.color,
                    }}
                  >
                    {res.badge}
                  </div>
                </div>

                {selectedRes === index && (
                  <motion.div
                    layoutId="selectedRes"
                    className="absolute inset-0 border-2 border-emerald-400 rounded-lg pointer-events-none"
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  />
                )}
              </motion.button>
            ))}
          </div>
        </div>

        {/* Format Selector */}
        <div className="w-full max-w-md mb-6">
          <h3 className="font-mono text-[10px] uppercase tracking-widest text-white/60 mb-3">
            Output Format
          </h3>
          <div className="flex gap-2">
            {formats.map((format) => (
              <motion.button
                key={format.id}
                onClick={() => setSelectedFormat(format.id)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className={`flex-1 p-2 rounded-lg border transition-all ${
                  selectedFormat === format.id
                    ? "bg-emerald-500/20 border-emerald-400/50"
                    : "bg-white/5 border-white/10 hover:border-white/20"
                }`}
              >
                <div className="text-center">
                  <span className="text-lg">{format.icon}</span>
                  <p className="font-mono text-[10px] text-white/80 mt-1">
                    {format.name}
                  </p>
                  <p className="text-[8px] text-white/40">{format.desc}</p>
                </div>
              </motion.button>
            ))}
          </div>
        </div>

        {/* Preview Box */}
        <motion.div
          key={selectedRes}
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="w-full max-w-md mb-6 p-4 bg-white/5 rounded-lg border border-white/10"
        >
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <FileImage className="w-4 h-4 text-white/60" />
              <span className="font-mono text-[10px] text-white/60">
                Output Preview
              </span>
            </div>
            <div className="font-mono text-[10px] text-white/40">
              {resolutions[selectedRes].size} PX
            </div>
          </div>

          {/* Dynamic size visualization */}
          <div className="relative h-16 bg-slate-800/50 rounded flex items-center justify-center overflow-hidden">
            <motion.div
              key={selectedRes}
              initial={{ width: "25%" }}
              animate={{ width: ["25%", "50%", "75%", "100%"][selectedRes] }}
              transition={{ duration: 0.4, ease: "easeOut" }}
              className="h-full bg-gradient-to-r from-emerald-500/50 to-emerald-400/30 rounded"
            >
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="font-mono text-xs font-bold text-white drop-shadow-lg">
                  {resolutions[selectedRes].name}
                </span>
              </div>
            </motion.div>
          </div>

          <div className="flex items-center justify-between mt-2 text-[10px] text-white/40">
            <span>Est. file size: {(["0.5", "1.5", "4.5", "16"][selectedRes])} MB</span>
            <span>{selectedFormat.toUpperCase()}</span>
          </div>
        </motion.div>

        {/* Export Button */}
        <motion.button
          onClick={handleExport}
          disabled={isExporting}
          whileHover={{ scale: isExporting ? 1 : 1.02 }}
          whileTap={{ scale: isExporting ? 1 : 0.98 }}
          className="w-full max-w-md py-3 bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/30 rounded-lg flex items-center justify-center gap-2 font-mono text-[10px] uppercase tracking-wider text-emerald-300 transition-colors disabled:opacity-50"
        >
          {isExporting ? (
            <>
              <div className="w-4 h-4 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin" />
              Exporting... {exportProgress}%
            </>
          ) : (
            <>
              <Download className="w-4 h-4" />
              Export Texture
            </>
          )}
        </motion.button>
      </div>

      {/* Progress Bar Overlay */}
      <AnimatePresence>
        {isExporting && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute bottom-16 left-8 right-8"
          >
            <div className="h-1 bg-white/10 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-emerald-500 to-emerald-400"
                initial={{ width: "0%" }}
                animate={{ width: `${exportProgress}%` }}
                transition={{ duration: 0.1 }}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Status Bar */}
      <div className="absolute bottom-4 left-4 right-4">
        <div className="flex items-center justify-between font-mono text-[10px]">
          <div className="flex items-center gap-4 text-white/60">
            <div className="flex items-center gap-1.5">
              <Zap className="w-3 h-3 text-emerald-400" />
              <span>BATCH EXPORT</span>
            </div>
            <div className="flex items-center gap-1.5">
              <FileImage className="w-3 h-3" />
              <span>3 FORMATS</span>
            </div>
          </div>
          <div className="text-emerald-400 flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
            READY
          </div>
        </div>
      </div>
    </div>
  );
}
