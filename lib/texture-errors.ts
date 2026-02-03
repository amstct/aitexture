/**
 * Texture Generation Error Handling Utilities
 */

/**
 * Error codes for texture generation operations
 */
export enum TextureErrorCode {
  INVALID_PROMPT = "INVALID_PROMPT",
  INSUFFICIENT_CREDITS = "INSUFFICIENT_CREDITS",
  API_ERROR = "API_ERROR",
  RATE_LIMITED = "RATE_LIMITED",
  STORAGE_ERROR = "STORAGE_ERROR",
  UNKNOWN_ERROR = "UNKNOWN_ERROR",
  CONFIGURATION_ERROR = "CONFIGURATION_ERROR",
}

/**
 * Custom error class for texture generation errors
 */
export class TextureGenerationError extends Error {
  constructor(
    public code: TextureErrorCode,
    message: string,
    public details?: any
  ) {
    super(message);
    this.name = "TextureGenerationError";
  }

  /**
   * Convert to API response format
   */
  toJSON() {
    return {
      success: false,
      error: {
        code: this.code,
        message: this.message,
        details: this.details,
      },
    };
  }
}

/**
 * Create an error response object
 */
export interface ErrorResponse {
  success: false;
  error: {
    code: TextureErrorCode;
    message: string;
    details?: any;
  };
}

/**
 * Create a standardized error response
 */
export function createErrorResponse(
  code: TextureErrorCode,
  message: string,
  details?: any
): ErrorResponse {
  return {
    success: false,
    error: { code, message, details },
  };
}

/**
 * Parse error and convert to appropriate TextureErrorCode
 */
export function parseTextureError(error: unknown): TextureGenerationError {
  if (error instanceof TextureGenerationError) {
    return error;
  }

  if (error instanceof Error) {
    const message = error.message.toLowerCase();

    // Check for API key errors
    if (message.includes("api key") || message.includes("authentication")) {
      return new TextureGenerationError(
        TextureErrorCode.CONFIGURATION_ERROR,
        "Server configuration error: Invalid or missing API credentials"
      );
    }

    // Check for rate limit errors
    if (message.includes("rate limit") || message.includes("quota")) {
      return new TextureGenerationError(
        TextureErrorCode.RATE_LIMITED,
        "Rate limit exceeded. Please try again later.",
        { originalMessage: error.message }
      );
    }

    // Check for network errors
    if (message.includes("network") || message.includes("fetch") || message.includes("timeout")) {
      return new TextureGenerationError(
        TextureErrorCode.API_ERROR,
        "Network error. Please check your connection and try again.",
        { originalMessage: error.message }
      );
    }

    // Generic API error
    return new TextureGenerationError(
      TextureErrorCode.API_ERROR,
      error.message || "An unexpected error occurred",
      { originalMessage: error.message }
    );
  }

  // Unknown error type
  return new TextureGenerationError(
    TextureErrorCode.UNKNOWN_ERROR,
    "An unexpected error occurred",
    { error }
  );
}

/**
 * Retry with exponential backoff
 */
export async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  maxRetries = 3,
  baseDelay = 1000
): Promise<T> {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error) {
      if (i === maxRetries - 1) throw error;

      // Don't retry on configuration or validation errors
      if (error instanceof TextureGenerationError) {
        if (
          error.code === TextureErrorCode.INVALID_PROMPT ||
          error.code === TextureErrorCode.CONFIGURATION_ERROR ||
          error.code === TextureErrorCode.INSUFFICIENT_CREDITS
        ) {
          throw error;
        }
      }

      // Exponential backoff with jitter
      const delay = baseDelay * Math.pow(2, i) + Math.random() * 500;
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }

  throw new Error("Max retries exceeded");
}
