"use client";

import FeatureBadge from "@/components/shared/FeatureBadge";
import { useTranslations } from "next-intl";
import { useState, useEffect } from "react";
import HeroTextureGenerator from "@/components/home/HeroTextureGenerator";

export default function Hero() {
  const t = useTranslations("Landing.Hero");
  const [externalPrompt, setExternalPrompt] = useState("");

  // Listen for custom event from TextureExamples
  useEffect(() => {
    const handleFillPrompt = (event: Event) => {
      const customEvent = event as CustomEvent<{ prompt: string }>;
      setExternalPrompt(customEvent.detail.prompt);
    };

    window.addEventListener("fillPrompt", handleFillPrompt);
    return () => window.removeEventListener("fillPrompt", handleFillPrompt);
  }, []);

  return (
    <section id="hero" className="relative w-full">
      <div className="container mx-auto">
        <div className="flex gap-8 py-12 lg:py-16 2xl:py-24 items-center justify-center flex-col">
          <FeatureBadge
            label={t("badge.label")}
            text={t("badge.text")}
            href={t("badge.href")}
          />
          <div className="flex gap-4 flex-col max-w-3xl">
            <h1 className="text-center z-10 text-lg md:text-7xl font-sans font-bold">
              <span className="title-gradient">{t("title")}</span>
            </h1>

            <p className="text-lg md:text-xl leading-relaxed tracking-tight text-muted-foreground text-center">
              {t("description")}
            </p>
          </div>

          {/* Interactive Texture Generator */}
          <HeroTextureGenerator externalPrompt={externalPrompt} />
        </div>
      </div>
    </section>
  );
}
