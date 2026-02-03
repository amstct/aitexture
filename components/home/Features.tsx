"use client";

import FeatureBadge from "@/components/shared/FeatureBadge";
import {
  SeamlessTextureVisualization,
  PBRMaterialVisualization,
  StyleLibraryVisualization,
  ResolutionExportVisualization,
  AIGenerationVisualization,
} from "@/components/home/visualizations";
import { Check } from "lucide-react";
import { useTranslations } from "next-intl";

type Feature = {
  title: string;
  description: string;
  details?: {
    title: string;
    description: string;
  }[];
  visualization?: string;
};

const FeatureCard = ({ feature, index }: { feature: Feature; index: number }) => {
  const isEven = index % 2 === 0;

  const getVisualization = () => {
    switch (index) {
      case 0:
        return <SeamlessTextureVisualization />;
      case 1:
        return <PBRMaterialVisualization />;
      case 2:
        return <StyleLibraryVisualization />;
      case 3:
        return <ResolutionExportVisualization />;
      case 4:
        return <AIGenerationVisualization />;
      default:
        return <SeamlessTextureVisualization />;
    }
  };

  return (
    <div className="w-full py-4">
      <div className="container mx-auto">
        <div
          className={`grid container p-8 grid-cols-1 gap-8 items-center lg:grid-cols-2 ${
            isEven ? "" : "lg:flex-row-reverse"
          }`}
        >
          <div className="flex gap-10 flex-col">
            <div className="flex gap-4 flex-col">
              <div className="flex gap-2 flex-col">
                <h3 className="text-3xl lg:text-5xl tracking-tighter max-w-xl text-left font-regular">
                  {feature.title}
                </h3>
                <p className="text-lg leading-relaxed tracking-tight text-muted-foreground max-w-xl text-left">
                  {feature.description}
                </p>
              </div>
            </div>
            <div className="grid lg:pl-6 grid-cols-1 sm:grid-cols-3 items-start lg:grid-cols-1 gap-6">
              {feature.details?.map((detail) => (
                <div
                  key={detail.title}
                  className="flex flex-row gap-6 items-start"
                >
                  <Check className="w-4 h-4 mt-2 text-primary shrink-0" />
                  <div className="flex flex-col gap-1">
                    <p>{detail.title}</p>
                    <p className="text-muted-foreground text-sm">
                      {detail.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-lg overflow-hidden">
            {getVisualization()}
          </div>
        </div>
      </div>
    </div>
  );
};

export default function Features() {
  const t = useTranslations("Landing.Features");

  const features: Feature[] = t.raw("items");

  return (
    <section id="features" className="py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <FeatureBadge
            label={t("badge.label")}
            text={t("badge.text")}
            className="mb-8"
          />
          <h2 className="text-center z-10 text-lg md:text-5xl font-sans font-semibold mb-4">
            <span className="title-gradient">{t("title")}</span>
          </h2>
          <p className="text-xl text-gray-600 dark:text-gray-400 max-w-3xl mx-auto">
            {t("description")}
          </p>
        </div>

        <div className="">
          {features.map((feature, index) => (
            <FeatureCard key={feature.title} feature={feature} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
}
