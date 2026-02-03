# AI Texture Generation API 规划文档

## 概述

本文档规划使用 OpenRouter + Gemini 模型实现 AI 纹理生成功能的完整 API 设计。

**技术选型:**
- **API Provider**: OpenRouter (https://openrouter.ai/)
- **Model**: `google/gemini-2-5-pro-explore` (支持图像生成)
- **API Key**: 已配置在 `.env.local` 中

---

## 一、OpenRouter API 基础信息

### 1.1 API 端点

```
POST https://openrouter.ai/api/v1/chat/completions
```

### 1.2 认证方式

```http
Authorization: Bearer $OPENROUTER_API_KEY
Content-Type: application/json
HTTP-Referer: $YOUR_SITE_URL
X-Title: $YOUR_SITE_NAME
```

### 1.3 模型信息

```json
{
  "model": "google/gemini-2-5-pro-explore",
  "provider": {
    "name": "Google",
    "url": "https://ai.google.dev/"
  },
  "capabilities": [
    "text_generation",
    "image_generation",
    "vision"
  ]
}
```

---

## 二、API 设计

### 2.1 纹理生成端点

#### 路由
```
POST /api/texture/generate
```

#### 请求结构

```typescript
interface TextureGenerateRequest {
  // 用户提示词
  prompt: string;

  // 可选：风格参数
  style?: TextureStyle;

  // 可选：分辨率
  resolution?: "1k" | "2k" | "4k";

  // 可选：额外参数
  options?: {
    negativePrompt?: string;
    seed?: number;
    guidanceScale?: number;
    numInferenceSteps?: number;
  };
}

type TextureStyle =
  | "wood"
  | "stone"
  | "concrete"
  | "brick"
  | "fabric"
  | "marble"
  | "metal"
  | "abstract";
```

#### 响应结构

```typescript
interface TextureGenerateResponse {
  success: boolean;
  data?: {
    // 生成的纹理图片 URL
    imageUrl: string;

    // 纹理元数据
    metadata: {
      id: string;
      prompt: string;
      style: TextureStyle;
      resolution: string;
      createdAt: string;
      width: number;
      height: number;
      format: string;
      size: number;
    };
  };
  error?: {
    code: string;
    message: string;
    details?: any;
  };
}
```

---

## 三、OpenRouter API 调用实现

### 3.1 基础 API 调用

```typescript
// lib/openrouter.ts

import OpenAI from 'openai';

const openai = new OpenAI({
  baseURL: 'https://openrouter.ai/api/v1',
  apiKey: process.env.OPENROUTER_API_KEY,
  defaultHeaders: {
    'HTTP-Referer': process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
    'X-Title': 'AI Texture Generator',
  },
});

interface GenerateTextureParams {
  prompt: string;
  style?: string;
  negativePrompt?: string;
}

export async function generateTexture(params: GenerateTextureParams) {
  const { prompt, style, negativePrompt } = params;

  // 构建增强的提示词
  const enhancedPrompt = buildTexturePrompt(prompt, style);

  const response = await openai.chat.completions.create({
    model: 'google/gemini-2-5-pro-explore',
    messages: [
      {
        role: 'system',
        content: 'You are an AI texture generator. Create seamless, tileable textures based on user descriptions.'
      },
      {
        role: 'user',
        content: enhancedPrompt,
      },
    ],
    // Gemini 图像生成参数
    max_tokens: 4096,
  });

  return response;
}
```

### 3.2 提示词构建

```typescript
// lib/prompts.ts

const STYLE_PROMPTS: Record<string, string> = {
  wood: "seamless wood texture, grain details, natural lighting",
  stone: "seamless stone texture, surface details, even lighting",
  concrete: "concrete texture, subtle variations, seamless edges",
  brick: "brick wall texture, weathered surface, seamless pattern",
  fabric: "fabric texture, weave details, seamless repeat",
  marble: "marble texture, vein details, polished surface",
  metal: "metal texture, brushed finish, seamless pattern",
  abstract: "abstract pattern, geometric design, seamless",
};

export function buildTexturePrompt(
  userPrompt: string,
  style?: string,
  options?: {
    negativePrompt?: string;
    resolution?: string;
  }
): string {
  const styleSuffix = style ? `, ${STYLE_PROMPTS[style]}` : '';
  const resolutionSuffix = options?.resolution
    ? `, ${options.resolution} resolution, 1024x1024 pixels`
    : ', 1024x1024 pixels';

  const negative = options?.negativePrompt
    ? `\nNegative: ${options.negativePrompt}`
    : '\nNegative: blurry, low quality, distorted edges, non-seamless';

  return `Generate a seamless tileable texture: ${userPrompt}${styleSuffix}${resolutionSuffix}${negative}`;
}
```

---

## 四、API 端点实现

### 4.1 主 API 路由

```typescript
// app/api/texture/generate/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { generateTexture } from '@/lib/openrouter';
import { saveTexture, getUserCredit } from '@/lib/db';

export const runtime = 'edge';
export const maxDuration = 30;

export async function POST(req: NextRequest) {
  try {
    // 1. 解析请求
    const body = await req.json();
    const { prompt, style = 'abstract', resolution = '1k', options } = body;

    // 2. 验证输入
    if (!prompt || typeof prompt !== 'string' || prompt.length > 500) {
      return NextResponse.json(
        { success: false, error: { code: 'INVALID_PROMPT', message: 'Invalid prompt' } },
        { status: 400 }
      );
    }

    // 3. 检查用户额度 (如果需要认证)
    // const session = await getServerSession();
    // const credits = await getUserCredit(session.user.id);
    // if (credits <= 0) {
    //   return NextResponse.json(
    //     { success: false, error: { code: 'INSUFFICIENT_CREDITS', message: 'No credits left' } },
    //     { status: 403 }
    //   );
    // }

    // 4. 调用 OpenRouter API
    const startTime = Date.now();
    const apiResponse = await generateTexture({
      prompt,
      style,
      negativePrompt: options?.negativePrompt,
    });
    const generationTime = Date.now() - startTime;

    // 5. 提取生成的图像
    const imageData = extractImageData(apiResponse);

    // 6. 保存到 R2 (可选)
    const imageUrl = await saveImageToR2(imageData, {
      prompt,
      style,
      resolution,
    });

    // 7. 保存记录到数据库
    const textureRecord = await saveTexture({
      prompt,
      style,
      resolution,
      imageUrl,
      generationTime,
      userId: session?.user?.id, // 如果有用户登录
    });

    // 8. 扣除用户额度 (如果需要)
    // await deductUserCredit(session.user.id);

    return NextResponse.json({
      success: true,
      data: {
        imageUrl,
        metadata: {
          id: textureRecord.id,
          prompt,
          style,
          resolution,
          createdAt: textureRecord.createdAt,
          width: 1024,
          height: 1024,
          format: 'png',
          size: imageData.size,
        },
      },
    });

  } catch (error) {
    console.error('Texture generation error:', error);

    return NextResponse.json(
      {
        success: false,
        error: {
          code: 'GENERATION_FAILED',
          message: 'Failed to generate texture',
          details: error instanceof Error ? error.message : String(error),
        }
      },
      { status: 500 }
    );
  }
}
```

### 4.2 图像数据提取

```typescript
// lib/image-utils.ts

export function extractImageData(apiResponse: any): {
  data: string; // base64
  size: number;
  format: string;
} {
  // Gemini 可能返回不同的响应格式
  // 需要根据实际 API 响应解析图像数据

  // 示例：假设响应包含 base64 图像
  if (apiResponse.choices?.[0]?.message?.content) {
    const content = apiResponse.choices[0].message.content;

    // 查找图像数据
    const imageMatch = content.match(/data:image\/(\w+);base64,(.+)/);
    if (imageMatch) {
      return {
        data: imageMatch[0],
        format: imageMatch[1],
        size: Math.round(imageMatch[0].length * 0.75), // 估算
      };
    }
  }

  throw new Error('No image data in response');
}
```

### 4.3 R2 存储实现

```typescript
// lib/r2-storage.ts

import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';

const r2Client = new S3Client({
  region: 'auto',
  endpoint: process.env.R2_PUBLIC_URL,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID!,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
  },
});

export async function saveImageToR2(
  imageData: { data: string; format: string },
  metadata: { prompt: string; style: string; resolution: string }
): Promise<string> {
  const filename = `textures/${Date.now()}-${metadata.style}.${imageData.format}`;

  // 从 base64 转换为 Buffer
  const base64Data = imageData.data.split(',')[1];
  const buffer = Buffer.from(base64Data, 'base64');

  const command = new PutObjectCommand({
    Bucket: process.env.R2_BUCKET_NAME!,
    Key: filename,
    Body: buffer,
    ContentType: `image/${imageData.format}`,
  });

  await r2Client.send(command);

  return `${process.env.R2_PUBLIC_URL}/${filename}`;
}
```

---

## 五、前端调用实现

### 5.1 React Hook

```typescript
// hooks/useTextureGeneration.ts

import { useState, useCallback } from 'react';

interface UseTextureGenerationOptions {
  onSuccess?: (imageUrl: string) => void;
  onError?: (error: Error) => void;
}

export function useTextureGeneration(options?: UseTextureGenerationOptions) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const generate = useCallback(async (params: {
    prompt: string;
    style?: string;
    resolution?: string;
  }) => {
    setIsGenerating(true);
    setError(null);
    setProgress(0);

    try {
      // 模拟进度更新
      const progressInterval = setInterval(() => {
        setProgress((prev) => Math.min(prev + 10, 90));
      }, 500);

      const response = await fetch('/api/texture/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
      });

      clearInterval(progressInterval);
      setProgress(100);

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error?.message || 'Generation failed');
      }

      const result = await response.json();

      if (result.success && result.data) {
        options?.onSuccess?.(result.data.imageUrl);
        return result.data;
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      setError(errorMessage);
      options?.onError?.(new Error(errorMessage));
    } finally {
      setIsGenerating(false);
      setProgress(0);
    }
  }, [options]);

  return { generate, isGenerating, progress, error };
}
```

### 5.2 Hero 组件集成

```typescript
// components/home/HeroTextureGenerator.tsx (修改部分)

import { useTextureGeneration } from '@/hooks/useTextureGeneration';

export default function HeroTextureGenerator() {
  const { generate, isGenerating, progress, error } = useTextureGeneration({
    onSuccess: (imageUrl) => {
      setResultImage(imageUrl);
      // 保存到用户历史
    },
    onError: (err) => {
      console.error('Generation failed:', err);
      // 显示错误提示
    },
  });

  const handleGenerate = async () => {
    if (!prompt.trim() || isGenerating) return;

    setCurrentStage(0);
    setIsGenerating(true);

    // 更新阶段进度
    const stages = ['Analyzing', 'Encoding', 'Generating', 'Enhancing', 'Finalizing'];
    for (let i = 0; i < stages.length; i++) {
      await new Promise(r => setTimeout(r, STAGE_DURATION));
      setCurrentStage(i);
    }

    await generate({
      prompt,
      style: selectedStyle,
      resolution: '1k',
    });

    setIsGenerating(false);
    setCurrentStage(0);
  };
}
```

---

## 六、错误处理

### 6.1 错误码定义

```typescript
// lib/errors.ts

export enum TextureErrorCode {
  INVALID_PROMPT = 'INVALID_PROMPT',
  INSUFFICIENT_CREDITS = 'INSUFFICIENT_CREDITS',
  API_ERROR = 'API_ERROR',
  RATE_LIMITED = 'RATE_LIMITED',
  STORAGE_ERROR = 'STORAGE_ERROR',
  UNKNOWN_ERROR = 'UNKNOWN_ERROR',
}

export class TextureGenerationError extends Error {
  constructor(
    public code: TextureErrorCode,
    message: string,
    public details?: any
  ) {
    super(message);
    this.name = 'TextureGenerationError';
  }
}
```

### 6.2 重试策略

```typescript
// lib/retry.ts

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

      const delay = baseDelay * Math.pow(2, i) + Math.random() * 1000;
      await new Promise(r => setTimeout(r, delay));
    }
  }

  throw new Error('Max retries exceeded');
}
```

---

## 七、速率限制

### 7.1 用户配额

```typescript
// lib/rate-limit.ts

import { Ratelimit } from '@unkey/ratelimit';
import { Redis } from '@upstash/redis';

// 创建 Redis 客户端
const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL!,
  token: process.env.UPSTASH_REDIS_REST_TOKEN!,
});

// 创建速率限制器
const ratelimit = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(10, '1 d'), // 每天 10 次
  analytics: true,
  prefix: '@texture-gen',
});

export async function checkRateLimit(userId: string): Promise<{
  success: boolean;
  remaining: number;
  reset: Date;
}> {
  return await ratelimit.limit(userId);
}
```

### 7.2 API 中间件

```typescript
// middleware.ts (部分)

export async function textureRateLimit(
  req: NextRequest
): Promise<NextResponse | null> {
  const session = await getServerSession();

  if (!session?.user) {
    // 免费用户 IP 限制
    const ip = req.ip ?? 'anonymous';
    const result = await checkRateLimit(`ip:${ip}`);

    if (!result.success) {
      return NextResponse.json(
        { error: 'Rate limit exceeded' },
        { status: 429 }
      );
    }
  }

  return null; // 继续处理请求
}
```

---

## 八、数据库模式

### 8.1 纹理记录表

```sql
CREATE TABLE textures (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,

  -- 生成参数
  prompt TEXT NOT NULL,
  style TEXT NOT NULL,
  resolution TEXT NOT NULL DEFAULT '1k',
  options JSONB,

  -- 生成结果
  image_url TEXT NOT NULL,
  image_key TEXT NOT NULL, -- R2 存储路径

  -- 元数据
  width INTEGER NOT NULL DEFAULT 1024,
  height INTEGER NOT NULL DEFAULT 1024,
  format TEXT NOT NULL DEFAULT 'png',
  size INTEGER, -- 字节

  -- 生成信息
  generation_time INTEGER, -- 毫秒
  model TEXT NOT NULL DEFAULT 'google/gemini-2-5-pro-explore',

  -- 状态
  is_public BOOLEAN DEFAULT false,
  is_deleted BOOLEAN DEFAULT false,

  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_textures_user_created ON textures(user_id, created_at DESC);
CREATE INDEX idx_textures_style ON textures(style);
CREATE INDEX idx_textures_public ON textures(is_public) WHERE is_deleted = false;
```

---

## 九、实施步骤

### Phase 1: 基础 API 集成
- [ ] 创建 `lib/openrouter.ts` API 客户端
- [ ] 实现提示词构建函数
- [ ] 创建基础 API 路由 `/api/texture/generate`
- [ ] 添加错误处理

### Phase 2: 存储集成
- [ ] 实现 R2 图像存储
- [ ] 创建数据库表结构
- [ ] 实现纹理记录保存

### Phase 3: 前端集成
- [ ] 创建 `useTextureGeneration` Hook
- [ ] 更新 `HeroTextureGenerator` 组件
- [ ] 实现进度显示

### Phase 4: 增强功能
- [ ] 添加用户认证检查
- [ ] 实现速率限制
- [ ] 添加用户配额管理
- [ ] 实现历史记录

### Phase 5: 优化
- [ ] 实现请求缓存
- [ ] 添加批量生成
- [ ] 实现风格预设
- [ ] 添加 Webhook 通知

---

## 十、测试计划

### 10.1 单元测试

```typescript
// __tests__/lib/openrouter.test.ts

describe('OpenRouter API', () => {
  it('should generate texture with valid prompt', async () => {
    const result = await generateTexture({
      prompt: 'oak wood texture',
      style: 'wood',
    });
    expect(result).toBeDefined();
  });
});
```

### 10.2 集成测试

```typescript
// __tests__/api/texture/generate.test.ts

describe('/api/texture/generate', () => {
  it('should return error for invalid prompt', async () => {
    const response = await fetch('/api/texture/generate', {
      method: 'POST',
      body: JSON.stringify({ prompt: '' }),
    });
    expect(response.status).toBe(400);
  });
});
```

---

## 十一、成本估算

### OpenRouter 定价

| Model | Input / Output | 价格 |
|-------|---------------|------|
| gemini-2-5-pro-explore | ~$0.001 / image | 1,000 张 ≈ $1 |

### 免费额度

- 每用户每天 10 张免费纹理
- 月活跃用户 1,000 人
- 月生成量: 30,000 张
- 月成本: ~$30

---

**文档版本**: v1.0
**创建日期**: 2025-01-18
**最后更新**: 2025-01-18
