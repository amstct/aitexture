/**
 * OpenRouter API Client for AI Texture Generation
 * Uses Google Gemini 2.5 Pro Explore model for image generation
 * @see https://openrouter.ai/docs
 */

import { createOpenRouter } from '@openrouter/ai-sdk-provider';
import { generateText } from 'ai';

export interface GenerateTextureParams {
  prompt: string;
  style?: TextureStyle;
  negativePrompt?: string;
  resolution?: TextureResolution;
}

export type TextureStyle =
  | "wood"
  | "stone"
  | "concrete"
  | "brick"
  | "fabric"
  | "marble"
  | "metal"
  | "abstract";

export type TextureResolution = "1k" | "2k" | "4k";

export interface TextureGenerationResult {
  imageData: string; // base64 data URL
  format: string;
  width: number;
  height: number;
  model: string;
}

/**
 * Style-specific prompt modifiers for better texture generation
 */
const STYLE_MODIFIERS: Record<TextureStyle, string> = {
  wood: "seamless wood texture, natural grain patterns, even lighting, high detail",
  stone: "seamless stone texture, surface details, even lighting, photorealistic",
  concrete: "seamless concrete texture, subtle surface variations, even lighting",
  brick: "seamless brick wall texture, weathered surface, even lighting, detailed mortar",
  fabric: "seamless fabric texture, weave details, even lighting, textile pattern",
  marble: "seamless marble texture, vein details, polished surface, even lighting",
  metal: "seamless metal texture, brushed finish, even lighting, industrial",
  abstract: "seamless abstract pattern, geometric design, even lighting",
};

/**
 * Resolution mapping to pixel dimensions
 */
const RESOLUTION_MAP: Record<TextureResolution, { width: number; height: number }> = {
  "1k": { width: 1024, height: 1024 },
  "2k": { width: 2048, height: 2048 },
  "4k": { width: 4096, height: 4096 },
};

/**
 * Default negative prompts for texture generation
 */
const DEFAULT_NEGATIVE_PROMPT = "blurry, low quality, distorted edges, non-seamless, watermark, text, logo, signature, ugly, deformed";

/**
 * Truncate base64 data in strings for logging purposes
 * Keeps only the first 50 characters of base64 data to avoid cluttering logs
 */
function truncateBase64ForLogging(obj: any, maxLength = 50): any {
  if (typeof obj === 'string') {
    // Check if it's a base64 data URL
    const dataUrlMatch = obj.match(/^(data:[^;]+;base64,)([A-Za-z0-9+/=]+)$/);
    if (dataUrlMatch) {
      const prefix = dataUrlMatch[1];
      const base64Data = dataUrlMatch[2];
      if (base64Data.length > maxLength) {
        return `${prefix}${base64Data.substring(0, maxLength)}... (truncated, ${base64Data.length} chars)`;
      }
      return obj;
    }
    // Check if it's plain base64 (without prefix)
    if (obj.match(/^[A-Za-z0-9+/=]{100,}$/)) {
      if (obj.length > maxLength) {
        return `${obj.substring(0, maxLength)}... (truncated, ${obj.length} chars)`;
      }
      return obj;
    }
    return obj;
  } else if (Array.isArray(obj)) {
    return obj.map(item => truncateBase64ForLogging(item, maxLength));
  } else if (obj && typeof obj === 'object') {
    const result: any = {};
    for (const [key, value] of Object.entries(obj)) {
      result[key] = truncateBase64ForLogging(value, maxLength);
    }
    return result;
  }
  return obj;
}

/**
 * Build an enhanced prompt for texture generation
 */
export function buildTexturePrompt(
  userPrompt: string,
  style?: TextureStyle,
  options?: {
    negativePrompt?: string;
    resolution?: TextureResolution;
  }
): string {
  const parts: string[] = [];

  // Main prompt
  parts.push(userPrompt);

  // Add style modifier
  if (style && STYLE_MODIFIERS[style]) {
    parts.push(STYLE_MODIFIERS[style]);
  }

  // Add resolution and technical specs
  const resolution = options?.resolution || "1k";
  const { width, height } = RESOLUTION_MAP[resolution];
  parts.push(`${width}x${height}px, seamless tileable texture`);

  // Add quality keywords
  parts.push("high quality, sharp details, professional, 8k");

  return parts.join(", ");
}

/**
 * Generate a texture using OpenRouter with Google Gemini 2.5 Pro Explore
 *
 * Note: Gemini 2.5 Pro Explore supports native image generation
 * The model returns base64 encoded image data
 *
 * @param params - Texture generation parameters
 * @returns Promise with generated texture data
 * @throws Error if generation fails
 */
export async function generateTexture(
  params: GenerateTextureParams
): Promise<TextureGenerationResult> {
  const { prompt, style, negativePrompt, resolution = "1k" } = params;

  if (!process.env.OPENROUTER_API_KEY) {
    throw new Error("Server configuration error: Missing OpenRouter API Key.");
  }

  // Build enhanced prompt
  const enhancedPrompt = buildTexturePrompt(prompt, style, { resolution });

  // Get resolution dimensions
  const { width, height } = RESOLUTION_MAP[resolution];

  try {
    // Use native fetch to call OpenRouter API with Gemini
    // Gemini 2.5 Pro Explore supports image generation through the API
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
        "HTTP-Referer": process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
        "X-Title": "AI Texture Generator",
      },
      body: JSON.stringify({
        model: "google/gemini-3-pro-image-preview",
        messages: [
          {
            role: "system",
            content: "You are an AI texture generator. Generate seamless, tileable texture images based on user descriptions. Return the image as inline data (base64 encoded).",
          },
          {
            role: "user",
            content: [
              {
                type: "text",
                text: enhancedPrompt,
              }
            ],
          },
        ],
        max_tokens: 4096,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("OpenRouter API error:", errorText);
      throw new Error(`OpenRouter API error: ${response.status} - ${errorText}`);
    }

    const data = await response.json();
    // Log response with truncated base64 data
    const truncatedData = truncateBase64ForLogging(data, 50);
    console.log("OpenRouter response:", JSON.stringify(truncatedData, null, 2));

    // Extract content from response - Gemini may return different formats
    const message = data.choices?.[0]?.message;
    if (!message) {
      throw new Error("No message received from API");
    }

    let imageData: string | null = null;
    
    // Gemini may return images in different fields:
    // 1. message.images (array of image objects)
    // 2. message.content (string or array)
    // 3. message.content with parts array
    
    // First, check message.images array (common for Gemini image generation)
    if (Array.isArray(message.images) && message.images.length > 0) {
      const imageObj = message.images[0];
      
      // Debug: log the image object structure
      const truncatedImageObj = truncateBase64ForLogging(imageObj, 50);
      console.log("Image object structure:", {
        keys: Object.keys(imageObj),
        hasImageUrl: !!imageObj.image_url?.url,
        hasUrl: !!imageObj.url,
        hasData: !!imageObj.data,
        hasBase64: !!imageObj.base64,
        fullObject: JSON.stringify(truncatedImageObj).substring(0, 500),
      });
      
      // Check various image object formats
      // Priority order based on common API response formats
      
      // 1. Check image_url.url (OpenRouter/Gemini format: { type: "image_url", image_url: { url: "data:..." } })
      if (imageObj.image_url?.url) {
        imageData = imageObj.image_url.url;
      } 
      // 2. Check direct url field
      else if (imageObj.url) {
        imageData = imageObj.url;
      } 
      // 3. Check data field (base64)
      else if (imageObj.data) {
        const mimeType = imageObj.mime_type || imageObj.content_type || 'image/png';
        if (typeof imageObj.data === 'string' && imageObj.data.startsWith('data:')) {
          imageData = imageObj.data;
        } else {
          imageData = `data:${mimeType};base64,${imageObj.data}`;
        }
      } 
      // 4. Check base64 field
      else if (imageObj.base64) {
        const mimeType = imageObj.mime_type || imageObj.content_type || 'image/png';
        imageData = `data:${mimeType};base64,${imageObj.base64}`;
      } 
      // 5. Check b64_json field (some APIs)
      else if (imageObj.b64_json) {
        const mimeType = imageObj.mime_type || imageObj.content_type || 'image/png';
        imageData = `data:${mimeType};base64,${imageObj.b64_json}`;
      } 
      // 6. Check nested image object
      else if (imageObj.image) {
        if (typeof imageObj.image === 'string') {
          imageData = imageObj.image;
        } else if (imageObj.image?.data) {
          const mimeType = imageObj.image.mime_type || 'image/png';
          imageData = `data:${mimeType};base64,${imageObj.image.data}`;
        } else if (imageObj.image?.url) {
          imageData = imageObj.image.url;
        }
      }
      
      // If still not found, try to extract from any string field that looks like base64
      if (!imageData) {
        for (const [key, value] of Object.entries(imageObj)) {
          if (typeof value === 'string' && value.length > 100) {
            // Check if it's a base64 data URL
            if (value.match(/data:image\/[a-zA-Z]+;base64,/)) {
              imageData = value;
              break;
            }
            // Check if it's plain base64 (without prefix)
            if (value.match(/^[A-Za-z0-9+/=]{100,}$/)) {
              imageData = `data:image/png;base64,${value}`;
              break;
            }
          }
        }
      }
    }
    
    // If not found in images array, try content field
    const content = message.content;
    if (!imageData && content) {
      // Try to extract image data from various formats
      const extractImageData = (input: any): string | null => {
        if (typeof input === 'string') {
          // Check for base64 data URL pattern
          const match = input.match(/data:image\/([a-zA-Z]+);base64,([a-zA-Z0-9+/=]+)/);
          if (match) return match[0];
          
          // Check for plain base64 (without data: prefix)
          const base64Match = input.match(/([A-Za-z0-9+/=]{100,})/);
          if (base64Match && base64Match[1].length > 100) {
            // Assume PNG format for base64 without prefix
            return `data:image/png;base64,${base64Match[1]}`;
          }
        } else if (Array.isArray(input)) {
          // Content is an array, check each item
          for (const item of input) {
            const result = extractImageData(item);
            if (result) return result;
          }
        } else if (input && typeof input === 'object') {
          // Check if it has parts array
          if (Array.isArray(input.parts)) {
            for (const part of input.parts) {
              const result = extractImageData(part);
              if (result) return result;
            }
          }
          // Check if it has inline_data
          if (input.inline_data?.data) {
            const mimeType = input.inline_data.mime_type || 'image/png';
            return `data:${mimeType};base64,${input.inline_data.data}`;
          }
          // Check all string values in the object
          for (const value of Object.values(input)) {
            const result = extractImageData(value);
            if (result) return result;
          }
        }
        return null;
      };

      imageData = extractImageData(content);
    }

    if (!imageData) {
      // Log detailed response for debugging (with truncated base64)
      const truncatedImages = Array.isArray(message.images) && message.images.length > 0 
        ? truncateBase64ForLogging(message.images[0], 50)
        : null;
      const truncatedContent = truncateBase64ForLogging(content, 50);
      
      console.error("Failed to extract image data. Response structure:", {
        hasChoices: !!data.choices,
        choicesLength: data.choices?.length,
        messageKeys: message ? Object.keys(message) : null,
        hasImages: !!message.images,
        imagesType: Array.isArray(message.images) ? 'array' : typeof message.images,
        imagesLength: Array.isArray(message.images) ? message.images.length : null,
        imagesPreview: truncatedImages ? JSON.stringify(truncatedImages).substring(0, 200) : null,
        contentType: typeof content,
        contentIsArray: Array.isArray(content),
        contentPreview: typeof truncatedContent === 'string' 
          ? truncatedContent.substring(0, 200) 
          : JSON.stringify(truncatedContent).substring(0, 200),
      });
      throw new Error("No image data found in response. The model may not support image generation through this endpoint, or the response format is unexpected.");
    }

    return {
      imageData,
      format: "png",
      width,
      height,
      model: "google/gemini-3-pro-image-preview",
    };
  } catch (error) {
    console.error("Texture generation error:", error);
    throw error;
  }
}

/**
 * Validate prompt before sending to API
 */
export function validatePrompt(prompt: string): { valid: boolean; error?: string } {
  if (!prompt || typeof prompt !== "string") {
    return { valid: false, error: "Prompt is required" };
  }

  if (prompt.trim().length === 0) {
    return { valid: false, error: "Prompt cannot be empty" };
  }

  if (prompt.length > 500) {
    return { valid: false, error: "Prompt is too long (max 500 characters)" };
  }

  return { valid: true };
}

export default null;
