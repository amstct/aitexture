# AI Texture Generator - 核心功能设计文档

## 概述

本文档专注于两个核心功能的实现设计：
1. **Hero 区域交互** - Generate Seamless Textures with AI 的具体交互功能
2. **AI 纹理示例展示区域** - 在主页中展示示例纹理

**参考网站**: https://www.myarchitectai.com/texture-generator
**文档版本**: v2.0 (简化聚焦版)
**最后更新**: 2025-01-18

---

# 第一部分: Hero 区域交互设计

## 1.1 Hero 交互功能概述

在 Hero 区域添加一个**内嵌的纹理生成预览组件**，让用户可以直接在首页体验 AI 纹理生成的效果。

### 功能目标
- 展示 AI 生成纹理的动态过程
- 用户可输入简短 prompt 并看到"模拟"生成结果
- 引导用户点击主 CTA 按钮进入完整生成页面
- 增强页面互动性和专业感

---

## 1.2 Hero 交互组件设计

### 组件名称: `HeroTextureGenerator`

```tsx
// components/home/HeroTextureGenerator.tsx

interface HeroTextureGeneratorProps {
  className?: string;
}

// 状态
interface GeneratorState {
  prompt: string;           // 用户输入的提示词
  isGenerating: boolean;    // 是否正在生成
  stage: number;            // 当前生成阶段 (0-4)
  resultUrl?: string;       // 生成结果图片URL
}

// 生成阶段
const GENERATION_STAGES = [
  { id: "prompt", label: "Analyzing Prompt", icon: "📝", duration: 1000 },
  { id: "encode", label: "Encoding Context", icon: "🧠", duration: 1500 },
  { id: "generate", label: "Generating Texture", icon: "✨", duration: 2000 },
  { id: "enhance", label: "Enhancing Details", icon: "💎", duration: 1500 },
  { id: "seamless", label: "Making Seamless", icon: "🔗", duration: 1000 },
];
```

### 视觉布局

```
┌─────────────────────────────────────────────────────────────────┐
│  ┌─────────────────────────────────────────────────────────┐    │
│  │  Generate Seamless Textures with AI                     │    │
│  │  Create stunning, tileable textures for games,          │    │
│  │  3D art, and design projects in seconds                 │    │
│  └─────────────────────────────────────────────────────────┘    │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │  [Texture Preview Area]                                 │    │
│  │                                                         │    │
│  │     ┌─────────────────────────────────────┐            │    │
│  │     │                                     │            │    │
│  │     │      [纹理预览 / 生成动画]           │            │    │
│  │     │                                     │            │    │
│  │     └─────────────────────────────────────┘            │    │
│  │                                                         │    │
│  │  [Prompt Input]                                         │    │
│  │  ┌───────────────────────────────────────────────┐    │    │
│  │  │ Describe your texture...                       │    │    │
│  │  └───────────────────────────────────────────────┘    │    │
│  │                                                         │    │
│  │  [Quick Prompts]                                        │    │
│  │  [Oak Wood] [Marble] [Concrete] [Brick] [+More]        │    │
│  │                                                         │    │
│  │  [Generate Button]                                     │    │
│  │  ┌───────────────────────────────────────────────┐    │    │
│  │  │           ✨ Generate Texture                 │    │    │
│  │  └───────────────────────────────────────────────┘    │    │
│  └─────────────────────────────────────────────────────────┘    │
│                                                                 │
│  [Start Generating Free]    [View Examples]                     │
└─────────────────────────────────────────────────────────────────┘
```

### 交互流程

1. **初始状态**
   - 显示预生成的示例纹理
   - Prompt 输入框显示占位符
   - 显示快速 Prompt 标签

2. **输入 Prompt**
   - 用户在输入框中输入描述
   - 或点击快速 Prompt 标签自动填充

3. **点击 Generate**
   - 显示生成动画（7秒）
   - 按钮变为 "Generating..." 并禁用
   - 阶段指示器逐步点亮

4. **生成完成**
   - 显示示例结果图（预置）
   - 显示 "Try this prompt in full generator" 链接
   - 重置按钮状态

---

## 1.3 快速 Prompt 设计

预定义的快速 Prompt，点击后自动填充：

```tsx
const QUICK_PROMPTS = [
  { label: "Oak Wood", prompt: "matte oak wood texture, even lighting, sharp details" },
  { label: "Marble", prompt: "white marble with gold veins, intricate details" },
  { label: "Concrete", prompt: "raw gray concrete texture, subtle surface variations" },
  { label: "Brick", prompt: "burnt clay brick wall texture, even lighting" },
];
```

---

## 1.4 示例结果图片

由于是 Hero 演示组件，使用预置的示例结果图片：

```
/public/images/hero-examples/
├── oak-wood.jpg
├── marble.jpg
├── concrete.jpg
└── brick.jpg
```

根据用户输入的 prompt 关键词匹配显示对应结果。

---

## 1.5 技术实现要点

### 客户端组件
```tsx
"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Wand2, Loader2, Sparkles } from "lucide-react";
```

### 状态管理
- 使用 `useState` 管理生成状态
- 使用 `useEffect` 实现阶段动画计时

### 动画效果
- 使用 Framer Motion 实现阶段切换动画
- 粒子背景效果（参考 AIGenerationVisualization）
- 平滑过渡效果

### 避免水合错误
- 使用预定义的粒子位置数组
- 避免使用 `Math.random()` 在初始渲染时

---

# 第二部分: AI 纹理示例展示区域

## 2.1 区域概述

在主页 Features 之后添加一个展示 AI 生成纹理示例的区域。

**位置**: `Features` 组件之后，`UseCases` 组件之前

---

## 2.2 布局设计

```
┌─────────────────────────────────────────────────────────────────┐
│                                                                 │
│           AI Texture Examples                                   │
│    See what you can create with example prompts                 │
│                                                                 │
│  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐           │
│  │         │  │         │  │         │  │         │           │
│  │ [图片]  │  │ [图片]  │  │ [图片]  │  │ [图片]  │           │
│  │         │  │         │  │         │  │         │           │
│  │Oak Wood │  │Walnut   │  │Pine Wood│  │Maple    │           │
│  │         │  │Wood     │  │         │  │Wood     │           │
│  │[Try]    │  │[Try]    │  │[Try]    │  │[Try]    │           │
│  └─────────┘  └─────────┘  └─────────┘  └─────────┘           │
│                                                                 │
│  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐           │
│  │Concrete │  │Stamped  │  │Cracked  │  │Clay     │           │
│  │Gray     │  │Concrete │  │Concrete │  │Brick    │           │
│  │[Try]    │  │[Try]    │  │[Try]    │  │[Try]    │           │
│  └─────────┘  └─────────┘  └─────────┘  └─────────┘           │
│                                                                 │
│  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐           │
│  │Linen    │  │Silk     │  │Leather  │  │Cotton   │           │
│  │Fabric   │  │Fabric   │  │Fabric   │  │Fabric   │           │
│  │[Try]    │  │[Try]    │  │[Try]    │  │[Try]    │           │
│  └─────────┘  └─────────┘  └─────────┘  └─────────┘           │
│                                                                 │
│  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐           │
│  │Marble   │  │Granite  │  │Lime-    │  │View All │           │
│  │Cala-    │  │Herring- │stone    │  │Examples │           │
│  │catta    │  │bone     │  │Tile     │  │   →     │           │
│  │[Try]    │  │[Try]    │  │[Try]    │  │         │           │
│  └─────────┘  └─────────┘  └─────────┘  └─────────┘           │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## 2.3 组件设计

### TextureExampleCard 组件

```tsx
// components/home/TextureExampleCard.tsx

interface TextureExample {
  id: string;
  category: string;
  title: string;
  imageUrl: string;
  prompt: string;
}

interface TextureExampleCardProps {
  example: TextureExample;
  onTryPrompt: (prompt: string) => void;
}
```

### 功能特性
- 悬停时轻微放大 (scale-105)
- 悬停时显示完整 prompt
- "Try This Prompt" 按钮 - 点击滚动到 Hero 区域并填充 prompt

### 视觉状态
```
默认状态:    图片 + 标题 + "Try" 按钮
悬停状态:    图片 + 标题 + Prompt 显示 + "Copy Prompt" 按钮
点击 Try:    滚动到 Hero 区域，自动填充 prompt
```

---

## 2.4 纹理示例数据

```tsx
// data/texture-examples.ts

export const TEXTURE_EXAMPLES: TextureExample[] = [
  // Wood Textures
  {
    id: "oak-wood",
    category: "wood",
    title: "Oak Wood",
    prompt: "matte oak wood texture, even lighting, sharp details",
    imageUrl: "/images/examples/wood/oak.jpg"
  },
  {
    id: "walnut-wood",
    category: "wood",
    title: "Walnut Wood",
    prompt: "glossy walnut texture, even lighting",
    imageUrl: "/images/examples/wood/walnut.jpg"
  },
  {
    id: "pine-wood",
    category: "wood",
    title: "Pine Wood",
    prompt: "creamy pine wood texture, even lighting",
    imageUrl: "/images/examples/wood/pine.jpg"
  },
  {
    id: "maple-wood",
    category: "wood",
    title: "Maple Wood",
    prompt: "maple wood texture, even lighting",
    imageUrl: "/images/examples/wood/maple.jpg"
  },

  // Concrete Textures
  {
    id: "gray-concrete",
    category: "concrete",
    title: "Gray Concrete",
    prompt: "texture of raw gray concrete, subtle surface variations, even lighting, sharp details",
    imageUrl: "/images/examples/concrete/gray.jpg"
  },
  {
    id: "stamped-concrete",
    category: "concrete",
    title: "Stamped Concrete",
    prompt: "stamped concrete texture",
    imageUrl: "/images/examples/concrete/stamped.jpg"
  },
  {
    id: "cracked-concrete",
    category: "concrete",
    title: "Cracked Concrete",
    prompt: "cracked concrete texture",
    imageUrl: "/images/examples/concrete/cracked.jpg"
  },
  {
    id: "clay-brick",
    category: "brick",
    title: "Clay Brick",
    prompt: "burnt clay brick wall texture, even lighting, sharp details",
    imageUrl: "/images/examples/brick/clay.jpg"
  },

  // Fabric Textures
  {
    id: "linen-fabric",
    category: "fabric",
    title: "Linen Fabric",
    prompt: "creamy linen texture, sharp details",
    imageUrl: "/images/examples/fabric/linen.jpg"
  },
  {
    id: "silk-fabric",
    category: "fabric",
    title: "Silk Fabric",
    prompt: "glossy black silk texture, intricate details",
    imageUrl: "/images/examples/fabric/silk.jpg"
  },
  {
    id: "leather-fabric",
    category: "fabric",
    title: "Leather",
    prompt: "plain black top-grain leather texture, intricate details",
    imageUrl: "/images/examples/fabric/leather.jpg"
  },
  {
    id: "cotton-fabric",
    category: "fabric",
    title: "Cotton Fabric",
    prompt: "red cotton texture",
    imageUrl: "/images/examples/fabric/cotton.jpg"
  },

  // Stone Textures
  {
    id: "marble-calcatta",
    category: "stone",
    title: "Marble Calacatta",
    prompt: "white marble texture, intricate details",
    imageUrl: "/images/examples/stone/marble.jpg"
  },
  {
    id: "granite-herringbone",
    category: "stone",
    title: "Granite Herringbone",
    prompt: "matte granite texture, intricate details",
    imageUrl: "/images/examples/stone/granite.jpg"
  },
  {
    id: "limestone-tile",
    category: "stone",
    title: "Limestone Tile",
    prompt: "limestone hexagonal tile texture",
    imageUrl: "/images/examples/stone/limestone.jpg"
  },
];
```

---

## 2.5 TextureExamples 主组件

```tsx
// components/home/TextureExamples.tsx

"use client";

import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { TEXTURE_EXAMPLES } from "@/data/texture-examples";
import TextureExampleCard from "./TextureExampleCard";

export default function TextureExamples() {
  const t = useTranslations("Landing.TextureExamples");

  return (
    <section className="py-20 bg-slate-50 dark:bg-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* 标题 */}
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-5xl font-bold mb-4">
            {t("title")}
          </h2>
          <p className="text-xl text-muted-foreground">
            {t("subtitle")}
          </p>
        </div>

        {/* 纹理网格 */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {TEXTURE_EXAMPLES.map((example) => (
            <TextureExampleCard
              key={example.id}
              example={example}
              onTryPrompt={(prompt) => {
                // 滚动到 Hero 区域并填充 prompt
                const heroSection = document.getElementById("hero");
                heroSection?.scrollIntoView({ behavior: "smooth" });
                // 触发 Hero 区域的 prompt 填充事件
                window.dispatchEvent(
                  new CustomEvent("fillPrompt", { detail: { prompt } })
                );
              }}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
```

---

## 2.6 翻译键值

### en/Landing.json
```json
{
  "TextureExamples": {
    "title": "AI Texture Examples",
    "subtitle": "See what you can create with example prompts",
    "tryPrompt": "Try This Prompt",
    "copyPrompt": "Copy Prompt",
    "copied": "Copied!"
  }
}
```

### zh/Landing.json
```json
{
  "TextureExamples": {
    "title": "AI 纹理示例",
    "subtitle": "查看示例提示词可以创作的内容",
    "tryPrompt": "试试此提示词",
    "copyPrompt": "复制提示词",
    "copied": "已复制!"
  }
}
```

### ja/Landing.json
```json
{
  "TextureExamples": {
    "title": "AI テクスチャの例",
    "subtitle": "サンプルプロンプトで作成できるものを見る",
    "tryPrompt": "このプロンプトを試す",
    "copyPrompt": "プロンプトをコピー",
    "copied": "コピーしました!"
  }
}
```

---

# 第三部分: 页面集成

## 3.1 主页结构更新

```tsx
// app/[locale]/(basic-layout)/page.tsx

export default function HomePage() {
  return (
    <>
      <Hero />
      <Features />
      <TextureExamples />  {/* 新增 */}
      <UseCases />
      <Testimonials />
      <FAQ />
      <CTA />
      <Pricing />
    </>
  );
}
```

## 3.2 Hero 组件更新

```tsx
// components/home/Hero.tsx

"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import HeroTextureGenerator from "./HeroTextureGenerator";
// ... other imports

export default function Hero() {
  const [externalPrompt, setExternalPrompt] = useState("");

  useEffect(() => {
    // 监听来自 TextureExamples 的 prompt 填充事件
    const handleFillPrompt = (event: CustomEvent<{ prompt: string }>) => {
      setExternalPrompt(event.detail.prompt);
    };

    window.addEventListener("fillPrompt", handleFillPrompt as EventListener);
    return () => {
      window.removeEventListener("fillPrompt", handleFillPrompt as EventListener);
    };
  }, []);

  return (
    <section id="hero" className="relative">
      {/* 原有的 Hero 内容 */}
      {/* ... */}

      {/* 新增的交互式生成器 */}
      <HeroTextureGenerator externalPrompt={externalPrompt} />
    </section>
  );
}
```

---

# 第四部分: 图片资源准备

## 4.1 Hero 示例图片

```
/public/images/hero-examples/
├── oak-wood.jpg          (512x512)
├── marble.jpg            (512x512)
├── concrete.jpg          (512x512)
└── brick.jpg             (512x512)
```

## 4.2 TextureExamples 图片

```
/public/images/examples/
├── wood/
│   ├── oak.jpg           (400x400)
│   ├── walnut.jpg        (400x400)
│   ├── pine.jpg          (400x400)
│   └── maple.jpg         (400x400)
├── concrete/
│   ├── gray.jpg          (400x400)
│   ├── stamped.jpg       (400x400)
│   └── cracked.jpg       (400x400)
├── brick/
│   └── clay.jpg          (400x400)
├── fabric/
│   ├── linen.jpg         (400x400)
│   ├── silk.jpg          (400x400)
│   ├── leather.jpg       (400x400)
│   └── cotton.jpg        (400x400)
└── stone/
    ├── marble.jpg        (400x400)
    ├── granite.jpg       (400x400)
    └── limestone.jpg     (400x400)
```

---

# 第五部分: 样式设计

## 5.1 配色方案

```css
/* 纹理卡片 */
--texture-card-bg: rgba(15, 23, 42, 0.6);
--texture-card-border: rgba(255, 255, 255, 0.1);
--texture-card-hover-bg: rgba(15, 23, 42, 0.8);
--texture-card-hover-border: rgba(99, 102, 241, 0.3);

/* Hero 生成器 */
--hero-generator-bg: rgba(15, 23, 42, 0.8);
--hero-generator-border: rgba(251, 191, 36, 0.2);
--hero-generator-accent: #f59e0b;
```

## 5.2 Tailwind 样式类

```tsx
// 纹理卡片
const cardStyles = `
  group relative bg-slate-900/60 backdrop-blur-xl
  rounded-xl border border-white/10
  overflow-hidden
  hover:scale-105 hover:border-indigo-500/30
  transition-all duration-300
`;

// Prompt 悬停覆盖层
const overlayStyles = `
  absolute inset-0 bg-black/80 backdrop-blur-sm
  opacity-0 group-hover:opacity-100
  transition-opacity duration-300
  flex items-center justify-center p-4
`;
```

---

# 第六部分: 响应式设计

## 6.1 断点配置

| 屏幕尺寸 | Hero 生成器 | TextureExamples 网格 |
|----------|-------------|---------------------|
| Mobile (<640px) | 单列，简化布局 | 2 列 |
| Tablet (640px-768px) | 单列，完整布局 | 3 列 |
| Desktop (>768px) | 完整布局 | 4 列 |
| Wide (>1280px) | 完整布局 | 4 列 |

---

# 第七部分: 实现清单

## Phase 1: Hero 交互组件

- [ ] 创建 `HeroTextureGenerator.tsx` 组件
- [ ] 实现 Prompt 输入和快速 Prompt 标签
- [ ] 实现生成动画（5个阶段）
- [ ] 添加示例结果图片
- [ ] 实现 externalPrompt prop 接收来自 TextureExamples 的 prompt
- [ ] 添加自定义事件监听
- [ ] 准备 4 张示例图片

## Phase 2: TextureExamples 区域

- [ ] 创建 `TextureExampleCard.tsx` 组件
- [ ] 创建 `TextureExamples.tsx` 主组件
- [ ] 创建 `data/texture-examples.ts` 数据文件
- [ ] 实现悬停显示 prompt 效果
- [ ] 实现 "Try This Prompt" 滚动功能
- [ ] 添加翻译键值（en, zh, ja）
- [ ] 准备 15 张示例图片
- [ ] 更新主页结构集成新组件

## Phase 3: 样式和动画

- [ ] 统一样式风格
- [ ] 添加过渡动画
- [ ] 响应式布局适配
- [ ] 深色模式适配

---

**文档版本**: v2.0
**创建日期**: 2025-01-18
**最后更新**: 2025-01-18
