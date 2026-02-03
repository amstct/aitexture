/**
 * Texture Generation API Route
 * Generates seamless textures using OpenRouter + google/gemini-2.5-flash-image
 *
 * POST /api/texture/generate
 */

import { apiResponse } from "@/lib/api-response";
import { generateTexture, validatePrompt, type TextureStyle, type TextureResolution } from "@/lib/openrouter";
import { parseTextureError, retryWithBackoff } from "@/lib/texture-errors";
import { serverUploadFile } from "@/lib/cloudflare/r2";
import { NextRequest } from "next/server";

// Configure route runtime
export const runtime = "edge";
export const maxDuration = 60;

// Request schema
interface GenerateRequestBody {
  prompt: string;
  style?: TextureStyle;
  resolution?: TextureResolution;
  options?: {
    negativePrompt?: string;
    saveToR2?: boolean; // Default: true
  };
}

// Response schema
interface GenerateSuccessResponse {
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

/**
 * POST handler for texture generation
 */
export async function POST(req: NextRequest) {
  const startTime = Date.now();

  try {
    // 1. Parse and validate request body
    let body: GenerateRequestBody;
    try {
      body = await req.json();
    } catch {
      return apiResponse.badRequest("Invalid JSON in request body");
    }

    const { prompt, style = "abstract", resolution = "1k", options } = body;

    // 2. Validate prompt
    const validation = validatePrompt(prompt);
    if (!validation.valid) {
      return apiResponse.badRequest(validation.error || "Invalid prompt");
    }

    // 3. Check R2 configuration (only if saveToR2 is explicitly true)
    const saveToR2 = options?.saveToR2 === true;
    if (saveToR2) {
      if (!process.env.R2_BUCKET_NAME || !process.env.R2_PUBLIC_URL) {
        return apiResponse.serverError("Server configuration error: R2 storage not configured");
      }
    }

    // 4. Generate texture with retry logic
    const result = await retryWithBackoff(async () => {
      return await generateTexture({
        prompt,
        style,
        negativePrompt: options?.negativePrompt,
        resolution,
      });
    });

    const generationTime = Date.now() - startTime;

    // 5. Process and save image
    let imageUrl: string;
    let imageKey: string;

    if (saveToR2) {
      // Upload to R2 storage
      const timestamp = Date.now();
      const filename = `texture-${timestamp}-${style}.png`;
      const path = `textures/${new Date().toISOString().split("T")[0]}`;

      try {
        const uploadResult = await serverUploadFile({
          data: result.imageData,
          contentType: `image/${result.format}`,
          path,
          key: filename,
        });

        imageUrl = uploadResult.url;
        imageKey = uploadResult.key;
      } catch (uploadError) {
        console.error("R2 upload failed:", uploadError);
        // Fallback to returning base64 data
        imageUrl = result.imageData;
        imageKey = "";
      }
    } else {
      // Return base64 data directly
      imageUrl = result.imageData;
      imageKey = "";
    }

    // 6. Build response
    const responseData: GenerateSuccessResponse = {
      imageUrl,
      metadata: {
        id: imageKey || `generated-${Date.now()}`,
        prompt,
        style,
        resolution,
        createdAt: new Date().toISOString(),
        width: result.width,
        height: result.height,
        format: result.format,
        size: Math.round(result.imageData.length * 0.75), // Approximate size
        model: result.model,
      },
    };

    console.log(`Texture generated in ${generationTime}ms`);

    return apiResponse.success(responseData);

  } catch (error) {
    console.error("Texture generation error:", error);

    // Parse error and return appropriate response
    const textureError = parseTextureError(error);

    // Return appropriate status code based on error type
    let statusCode = 500;
    switch (textureError.code) {
      case "INVALID_PROMPT":
        statusCode = 400;
        break;
      case "RATE_LIMITED":
        statusCode = 429;
        break;
      case "CONFIGURATION_ERROR":
        statusCode = 500;
        break;
      default:
        statusCode = 500;
    }

    return apiResponse.error(textureError.message, statusCode);
  }
}

/**
 * GET handler - return API info
 */
export async function GET() {
  return apiResponse.success({
    name: "AI Texture Generation API",
    version: "1.0.0",
    endpoints: {
      generate: {
        method: "POST",
        path: "/api/texture/generate",
        description: "Generate a seamless texture from text prompt",
        parameters: {
          prompt: "string (required) - Text description of the texture",
          style: "string (optional) - wood, stone, concrete, brick, fabric, marble, metal, abstract",
          resolution: "string (optional) - 1k, 2k, 4k (default: 1k)",
          options: {
            negativePrompt: "string (optional) - Things to avoid in the texture",
            saveToR2: "boolean (optional) - Save to R2 storage (default: true)",
          },
        },
      },
    },
    models: {
      default: "google/gemini-2.5-flash-image",
      provider: "OpenRouter",
    },
  });
}
