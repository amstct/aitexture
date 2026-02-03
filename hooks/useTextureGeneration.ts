/**
 * React Hook for Texture Generation
 * Provides a simple interface for generating textures via the API
 */

"use client";

import { useState, useCallback, useRef } from "react";
import type { TextureStyle, TextureResolution } from "@/lib/openrouter";

// Type definitions
export interface TextureGenerationParams {
  prompt: string;
  style?: TextureStyle;
  resolution?: TextureResolution;
  options?: {
    negativePrompt?: string;
  };
}

export interface TextureGenerationResult {
  imageUrl: string;
  metadata: {
    id: string;
    prompt: string;
    style: TextureStyle;
    resolution: TextureResolution;
    createdAt: string;
    width: number;
    height: number;
    format: string;
    size: number;
    model: string;
  };
}

export interface TextureGenerationError {
  code: string;
  message: string;
  details?: any;
}

export interface UseTextureGenerationOptions {
  onSuccess?: (result: TextureGenerationResult) => void;
  onError?: (error: TextureGenerationError) => void;
  onProgress?: (stage: string, progress: number) => void;
}

// Generation stages
const GENERATION_STAGES = [
  { id: "prompt", label: "Analyzing Prompt", progress: 10 },
  { id: "encode", label: "Encoding Context", progress: 30 },
  { id: "generate", label: "Generating Texture", progress: 60 },
  { id: "enhance", label: "Enhancing Details", progress: 80 },
  { id: "seamless", label: "Making Seamless", progress: 95 },
];

export function useTextureGeneration(options?: UseTextureGenerationOptions) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [stage, setStage] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<TextureGenerationResult | null>(null);

  // Track abort controller for cancellation
  const abortControllerRef = useRef<AbortController | null>(null);

  /**
   * Generate a texture from a prompt
   */
  const generate = useCallback(
    async (params: TextureGenerationParams): Promise<TextureGenerationResult | null> => {
      // Reset state
      setIsGenerating(true);
      setError(null);
      setResult(null);
      setProgress(0);
      setStage(0);

      // Create abort controller for this request
      abortControllerRef.current = new AbortController();

      // Progress simulation stages
      const stageInterval = setInterval(() => {
        setStage((prev) => {
          const next = Math.min(prev + 1, GENERATION_STAGES.length - 1);
          if (options?.onProgress) {
            options.onProgress(
              GENERATION_STAGES[next].id,
              GENERATION_STAGES[next].progress
            );
          }
          setProgress(GENERATION_STAGES[next].progress);
          return next;
        });
      }, 1200);

      try {
        // Call API
        const response = await fetch("/api/texture/generate", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(params),
          signal: abortControllerRef.current.signal,
        });

        // Clear stage interval
        clearInterval(stageInterval);

        // Parse response
        const data = await response.json();

        // Helper function to truncate base64 data in logs
        const truncateBase64 = (obj: any, maxLength = 50): any => {
          if (typeof obj === 'string') {
            const dataUrlMatch = obj.match(/^(data:[^;]+;base64,)([A-Za-z0-9+/=]+)$/);
            if (dataUrlMatch) {
              const prefix = dataUrlMatch[1];
              const base64Data = dataUrlMatch[2];
              if (base64Data.length > maxLength) {
                return `${prefix}${base64Data.substring(0, maxLength)}... (truncated, ${base64Data.length} chars)`;
              }
            }
            if (obj.match(/^[A-Za-z0-9+/=]{100,}$/)) {
              return obj.length > maxLength ? `${obj.substring(0, maxLength)}... (truncated, ${obj.length} chars)` : obj;
            }
          } else if (Array.isArray(obj)) {
            return obj.map(item => truncateBase64(item, maxLength));
          } else if (obj && typeof obj === 'object') {
            const result: any = {};
            for (const [key, value] of Object.entries(obj)) {
              result[key] = truncateBase64(value, maxLength);
            }
            return result;
          }
          return obj;
        };

        // Debug: log the response for troubleshooting (with truncated base64)
        console.log("API Response status:", response.status, "ok:", response.ok);
        console.log("API Response data:", truncateBase64(data, 50));

        if (!response.ok) {
          const errorMsg = typeof data.error === 'string' ? data.error : JSON.stringify(data.error);
          throw new Error(errorMsg || "Generation failed");
        }

        if (!data.success) {
          const errorMsg = typeof data.error === 'string' ? data.error : JSON.stringify(data.error);
          throw new Error(errorMsg || "Generation failed");
        }

        // Set final progress
        setProgress(100);
        if (options?.onProgress) {
          options.onProgress("complete", 100);
        }

        // Success
        const result = data.data as TextureGenerationResult;
        setResult(result);
        options?.onSuccess?.(result);

        return result;
      } catch (err) {
        // Clear stage interval
        clearInterval(stageInterval);

        // Debug: log the full error
        console.error("Generation catch block error:", err);
        console.error("Error type:", typeof err);
        console.error("Error keys:", err ? Object.keys(err) : "err is null/undefined");

        // Handle abort
        if (err instanceof Error && err.name === "AbortError") {
          setError("Generation was cancelled");
          return null;
        }

        // Handle other errors
        let errorMessage = "An unknown error occurred";

        if (err instanceof Error) {
          errorMessage = err.message;
        } else if (typeof err === 'string') {
          errorMessage = err;
        } else if (err && typeof err === 'object') {
          // Try to extract message from error object
          errorMessage = (err as any).message || JSON.stringify(err);
        }

        setError(errorMessage);

        if (options?.onError) {
          options.onError({
            code: "GENERATION_ERROR",
            message: errorMessage,
          });
        }

        return null;
      } finally {
        setIsGenerating(false);
        abortControllerRef.current = null;
      }
    },
    [options]
  );

  /**
   * Cancel the current generation
   */
  const cancel = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsGenerating(false);
    setProgress(0);
    setStage(0);
  }, []);

  /**
   * Reset the state
   */
  const reset = useCallback(() => {
    setIsGenerating(false);
    setProgress(0);
    setStage(0);
    setError(null);
    setResult(null);
  }, []);

  /**
   * Get current stage info
   */
  const currentStageInfo = GENERATION_STAGES[stage] || {
    id: "idle",
    label: "Ready",
    progress: 0,
  };

  return {
    generate,
    cancel,
    reset,
    isGenerating,
    progress,
    stage,
    currentStage: currentStageInfo,
    error,
    result,
    stages: GENERATION_STAGES,
  };
}

export type UseTextureGenerationReturn = ReturnType<typeof useTextureGeneration>;
