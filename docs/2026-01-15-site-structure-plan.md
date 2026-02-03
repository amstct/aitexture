# AI纹理与图案生成SaaS网站 - 站点结构规划

**规划日期**: 2026年1月15日
**基于调研文档**: `docs/2026-01-15-ai-image-generation-saas-market-research.md`

---

## 一、项目概述

### 1.1 项目定位

一个专注于**AI纹理与图案生成**的SaaS订阅网站，服务于：
- 3D游戏开发者
- 3D艺术家和建模师
- 建筑设计师和室内设计师
- 网页和UI设计师
- 纺织与时尚设计师
- DIY爱好者和创作者

### 1.2 核心价值主张

| 价值主张 | 描述 |
|----------|------|
| 无缝平铺 | 生成可无限重复的纹理，消除人工拼接的痛点 |
| PBR材质输出 | 一键生成符合现代渲染引擎要求的PBR贴图包 |
| 风格一致性 | 保持项目内视觉风格的统一性 |
| 多分辨率支持 | 同时支持从1K到8K的不同分辨率需求 |
| 工作流简化 | 从提示到下载的完整工作流，无需切换多个工具 |

---

## 二、技术栈选型

### 2.1 前端框架

**Next.js 15 (App Router)** - 支持服务端渲染(SSR)，首屏加载更快
- **TypeScript** - 类型安全，大型项目必备
- **React 19** - 现代化UI框架，组件生态丰富
- **Tailwind CSS** - 样式系统，或shadcn/ui（中国团队友好）
- **shadcn/ui** - UI组件库，适合SaaS产品
- **Framer Motion** - 页面动画效果（可选，用于教程和引导）
- **TanStack Table** - 表格组件，用于纹理列表和参数展示
- **React Hotkeys Toast** - 优雅的提示反馈

### 2.2 后端技术

**API框架**:
- **Next.js API Routes** - API路由，未来可迁移
- **tRPC** - 类型安全的API通信

**数据库**:
- **PostgreSQL** - 主数据库，存储用户、纹理、订阅等数据
- **Redis** - 缓存层，用于请求队列、会话管理、速率限制

**AI模型API**:
- **Replicate** - Stable Diffusion XL，成本控制
- **Flux API** - 高质量纹理生成（可选）
- **Hugging Face Inference** - 自定义模型训练

**存储**:
- **AWS S3** - 存储纹理文件（PNG、PSD、JPG）
- **CloudFront CDN** - 加速静态资源访问

**认证与支付**:
- **NextAuth.js** - 认证系统
- **Clerk** - 订阅管理
- **Stripe** - 支付处理

---

## 三、网站结构设计

### 3.1 页面结构

```
┌─────────────────────────────────────────────────────────────────┐
│                     首页 (Landing)                                    │
├─────────────────────────────────────────────────────────────────────┤
│  - 品牌Logo和导航                                       │
│  - 核心价值主张                                             │
│  - 快速开始CTA (生成纹理按钮)                               │
│  - 功能展示预览                                             │
├─────────────────────────────────────────────────────────────────────┤
│                     登录页                                │
├─────────────────────────────────────────────────────────────────────┤
│  - 用户注册/登录                                            │
│  - 订阅计划展示                                             │
├─────────────────────────────────────────────────────────────────────┤
│                     仪表盘                                │
├─────────────────────────────────────────────────────────────────────┤
│  - 我的纹理库                                                 │
│  - 生成历史                                                   │
│  - 风格模板                                                   │
│  - 用量统计                                                   │
│  - 订阅管理                                                   │
└─────────────────────────────────────────────────────────────────────┘
└──────────────────────────────────────────────────────────────────────────┘
```

### 3.2 路由设计

| 路径 | 路径描述 |
|--------|----------|
| / | 首页 |
| /auth/login | 登录页 |
| /auth/register | 注册页 |
| /auth/forgot-password | 忘记密码 |
| /dashboard | 仪表盘（需登录） |
| /dashboard/generate | 生成页面（核心功能） |
| /dashboard/library | 我的纹理库（需登录） |
| /dashboard/templates | 风格模板（需登录） |
| /dashboard/history | 生成历史（需登录） |
| /dashboard/settings | 设置（需登录） |
| /pricing | 定价页面 |
| /api/docs | API文档（公开） |
| /blog | 博客/教程 |
| /help | 帮助中心 |

### 3.3 核心页面说明

#### 首页 (/)
- 品牌Logo、导航栏、CTA按钮
- 核心价值主张卡片（3-4个）
- 功能展示预览区（模拟UI截图）
- 社交证明（用户数量、满意度）

#### 登录页 (/auth/login)
- 邮箱登录：Email/密码
- 第三方登录：Google/GitHub（未来扩展）
- "忘记密码"链接

#### 注册页 (/auth/register)
- 注册表单：Email、密码、确认密码
- 服务条款同意
- 订阅计划选择器（注册时引导）

#### 仪表盘-生成页面 (/dashboard/generate)
**左侧边栏**:
- 提示词输入区（多行文本框，支持预设模板）
- 风格选择器：8+种风格类别，展开/收起
- 分辨率选择：1K、2K、4K、8K（按钮组）
- 高级选项折叠面板

**中间画布区**:
- 实时预览：WebGL实时渲染
- 生成按钮：主按钮+快捷键（Cmd+Enter）
- 生成历史：本次会话的生成结果缩略图列表
- 参数控制：粗糙度、细节等级、随机种子（滑块）
- 批量操作：批量生成当前设置

**右侧信息区**:
- 提示词显示
- 当前设置摘要
- 生成统计：本次会话的生成次数、剩余额度
- 下载按钮：下载单个/批量/全部
- 水印说明（免费层）

#### 仪表盘-纹理库 (/dashboard/library)
**布局**:
- 顶部筛选栏：风格类别、分辨率、日期筛选
- 主网格区：卡片式纹理展示
- 每个卡片显示：缩略图、名称、创建日期、分辨率标签
- 卡片操作：预览、收藏、下载、复制提示词

#### 仪表盘-风挌模板 (/dashboard/templates)
**布局**:
- 左侧：模板类别列表（几何、自然、抽象、工业等）
- 右侧：模板卡片网格
- 每个模板卡片：预览图、名称、使用说明
- 模板操作：一键应用、复制提示词、收藏

---

## 四、核心功能详细设计

### 4.1 MVP功能清单（第一阶段）

#### 功能1: 文本到纹理生成

| 功能点 | 描述 | 技术实现 |
|----------|------|--------|
| 提示词输入 | 支持多行文本输入，自动换行 | React Hook Form |
| 风格预设 | 8+种预设风格，可展开/收起 | 前端存储 |
| 智能提示 | 根据选择风格自动推荐提示词 | 前端逻辑 |
| 提示词保存 | 支持保存常用提示词为模板 | PostgreSQL |
| 提示词历史 | 显示最近使用的提示词 | Local Storage |

#### 功能2: 基础风格库

| 功能点 | 描述 | 技术实现 |
|----------|------|--------|
| 风格分类 | 6-8个主分类：木材、石材、织物、金属、抽象、自然、科幻、工业、复古、混凝土 | shadcn/ui Tabs |
| 子风格选择 | 每个分类下4-12种子风格 | shadcn/ui Grid |
| 风格预览 | 鼠标悬停显示大图预览 | shadcn/ui Image |
| 风格应用 | 点击自动填充到提示词和风格选择 | Click事件 |

#### 功能3: 自动无缝处理

| 功能点 | 描述 | 技术实现 |
|----------|------|--------|
| 接缝检测 | 使用Replicate API的无缝模型 | API调用 |
| 自动修复 | 生成后自动检测并标记接缝区域 | Canvas 处理 |
| 接缝预览 | 网格实时平铺预览，高亮潜在问题 | Three.js 渲染 |
| 重试机制 | 允许用户在接缝位置重新生成 | 状态管理 |

#### 功能4: 基础PBR贴图生成

| 功能点 | 描述 | 技术实现 |
|----------|------|--------|
| Albedo图 | 主纹理颜色图 | Stable Diffusion + ControlNet |
| Normal贴图 | 法线贴图，表现表面凹凸 | 自定义ControlNet |
| Roughness图 | 粗糙度图，控制材质表面质感 | 自定义ControlNet |
| 一键生成 | 单个API调用生成完整PBR包 | 聚合API调用 |

#### 功能5: 多分辨率导出

| 功能点 | 描述 | 技术实现 |
|----------|------|--------|
| 分辨率选择 | 1K、2K、4K、8K（1024-8192像素） | Form Select |
| 批量导出 | 根据选择生成多个分辨率版本 | 异步API |
| 格式支持 | PNG（默认）、PSD、JPG（V2阶段） | SharpJS库 |
| 文件名 | 根据用户输入自动命名（如 `wood_texture_001.png`） |

#### 功能6: PNG格式导出

| 功能点 | 描述 | 技术实现 |
|----------|------|--------|
| 主纹理图 | 直接Albedo PNG下载 | AWS S3 预签名URL |
| PBR贴图 | ZIP打包下载（4个文件） | AWS S3 打包API |
| 下载队列 | 防止重复下载，完成后通知 | Browser Notifications |

#### 功能7: 用户账户系统

| 功能点 | 描述 | 技术实现 |
|----------|------|--------|
| 用户注册/登录 | NextAuth.js认证 | JWT + PostgreSQL |
| 用户资料 | 姓名、头像、公司、行业 | Prisma ORM |
| 生成历史 | 记录每次生成的纹理 | PostgreSQL |
| 收藏管理 | 纹理和提示词收藏 | PostgreSQL |
| 信用系统 | 免费生成次数、付费下载额度 | 自定义计数器 |

#### 功能8: 免费额度限制

| 功能点 | 描述 | 技术实现 |
|----------|------|--------|
| 信用系统 | 每日免费10张纹理，重置 | 定时任务+Redis |
| 水印策略 | 免费纹理添加小水印（右下角） | Canvas 绘制 |
| 下载限制 | 免费层1K分辨率，付费层解锁高分辨率 | 后端验证 |
| 用量统计 | 实时显示剩余额度，达到限制时提示升级 | React State |

### 4.2 增强功能清单（第二阶段）

#### 功能9: 参考图像输入

| 功能点 | 描述 | 技术实现 |
|----------|------|--------|
| 图像上传 | 支持拖拽上传，最大5MB | React Dropzone |
| 参考预览 | 实时显示上传的图像 | FileReader API |
| 风格提取 | 分析上传图像的主色调和纹理特征 | OpenCV.js |
| 风格迁移 | 将参考风格应用到新生成纹理 | LoRA微调 |

#### 功能10: 实时3D预览

| 功能点 | 描述 | 技术实现 |
|----------|------|--------|
| WebGL渲染 | Three.js + WebGLRenderer | 动态光照 |
| 材质预览 | 应用纹理到球体、平面、立方体 | Three.js Mesh |
| 相机控制 | 旋转、缩放、平移 | OrbitControls |
| 高亮接缝 | 自动检测并高亮接缝区域 | ShaderMaterial |

#### 功能11: 高级PBR

| 功能点 | 描述 | 技术实现 |
|----------|------|--------|
| Displacement贴图 | 凹凸贴图，增加3D细节 | Stable Diffusion ControlNet |
| AO贴图 | 环境光遮蔽贴图 | Stable Diffusion ControlNet |
| 批量生成 | 一键生成完整PBR包 | 4个并行API调用 |

#### 功能12: 批量生成

| 功能点 | 描述 | 技术实现 |
|----------|------|--------|
| 变体类型 | 颜色变体、粗糙度变体、细节等级 | 表单选择 |
| 数量控制 | 批量生成2-50个变体 | 状态管理 |
| 批量队列 | 使用Redis队列，支持后台任务 | BullMQ |
| 进度反馈 | WebSocket实时推送生成进度 | Socket.io |

---

## 五、数据库设计

### 5.1 核心表结构

#### users 表
```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  full_name VARCHAR(100),
  avatar_url TEXT,
  company VARCHAR(255),
  industry VARCHAR(100),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  subscription_tier VARCHAR(50) DEFAULT 'free',
  subscription_status VARCHAR(20) DEFAULT 'active',
  credits_remaining INTEGER DEFAULT 0,
  free_credits_used INTEGER DEFAULT 0
  paid_credits_used INTEGER DEFAULT 0,
  stripe_customer_id VARCHAR(255),
  last_login_at TIMESTAMP
);
```

#### textures 表
```sql
CREATE TABLE textures (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  name VARCHAR(255) NOT NULL,
  prompt TEXT NOT NULL,
  style_id UUID REFERENCES style_categories(id),
  resolution ENUM('1k', '2k', '4k', '8k') DEFAULT '1k',
  is_seamless BOOLEAN DEFAULT true,
  seamless_score DECIMAL(3,2),

  albedo_url TEXT,
  normal_url TEXT,
  roughness_url TEXT,
  displacement_url TEXT NULL,
  ao_url TEXT NULL,
  file_size_bytes BIGINT,
  generation_time_ms INTEGER,
  created_at TIMESTAMP DEFAULT NOW(),

  INDEX idx_user_created (user_id, created_at DESC),
  INDEX idx_style_category (style_id),
  INDEX idx_resolution (resolution)
);
```

#### generation_history 表
```sql
CREATE TABLE generation_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  session_id UUID,
  prompt TEXT NOT NULL,
  settings JSONB,
  status VARCHAR(50) DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT NOW(),
  completed_at TIMESTAMP,

  INDEX idx_user_session (user_id, session_id DESC),
  INDEX idx_status (status),
  INDEX idx_created (created_at DESC)
);
```

#### style_categories 表
```sql
CREATE TABLE style_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL UNIQUE,
  parent_id UUID REFERENCES style_categories(id),
  icon_url TEXT,
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW()
);
```

#### templates 表
```sql
CREATE TABLE templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  prompt_template TEXT NOT NULL,
  is_public BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT NOW(),

  INDEX idx_user_public (user_id, is_public),
  INDEX idx_public (is_public)
);
```

#### favorites 表
```sql
CREATE TABLE favorites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  texture_id UUID REFERENCES textures(id) ON DELETE CASCADE,
  template_id UUID REFERENCES templates(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT NOW(),

  UNIQUE KEY unique_user_texture (user_id, texture_id),
  UNIQUE KEY unique_user_template (user_id, template_id)
);
```

### 5.2 API端点设计

#### POST /api/v1/generate
```typescript
// 请求体
interface GenerateTextureRequest {
  prompt: string;
  styleCategoryId?: string;
  resolution?: '1k' | '2k' | '4k' | '8k';
  seed?: string;
  variations?: number;
  roughness?: number;
  detail?: number;
}

// 响应体
interface GenerateTextureResponse {
  sessionId: string;
  textures: Texture[];
  creditsUsed: number;
  creditsRemaining: number;
  estimatedTime: number;
}

interface Texture {
  id: string;
  albedoUrl: string;
  normalUrl: string;
  roughnessUrl: string;
  displacementUrl?: string;
  aoUrl?: string;
  fileSize: number;
  generationTime: number;
}
```

#### POST /api/v1/generate/batch
```typescript
interface BatchGenerateRequest {
  sessionName: string;
  requests: GenerateTextureRequest[];
}

// 核心逻辑
1. 验证用户额度
2. 创建generation_history记录（pending状态）
3. 并行调用纹理生成API
4. 处理无缝检测和修复
5. 上传文件到AWS S3
6. 更新用户额度
7. 标记generation_history为completed
```

#### GET /api/v1/history
```typescript
// 获取用户生成历史
// 支持分页、筛选、排序
```

#### POST /api/v1/favorites
```typescript
// 收藏/取消收藏纹理或模板
```

#### GET /api/v1/templates
```typescript
// 获取预设模板列表（用户模板+公共模板）
```

#### POST /api/v1/upload-reference
```typescript
// 上传参考图像用于风格迁移
// 使用临时S3预签名URL
```

#### GET /api/v1/credits
```typescript
// 获取用户信用额度信息
```

---

## 六、前端组件设计

### 6.1 核心组件列表

| 组件路径 | 组件名称 | 描述 | 使用shadcn/ui |
|-----------|----------|--------|----------|
| components/ui/Input | 输入框 | 否（自实现） |
| components/ui/Select | 选择器 | 否（自实现） |
| components/ui/Button | 按钮 | 是 |
| components/ui/Card | 卡片 | 是 |
| components/ui/Tabs | 标签页 | 是 |
| components/ui/Modal | 模态框 | 是 |
| components/ui/Toast | 提示 | 是 |
| components/ui/Avatar | 头像 | 是 |
| components/ui/Badge | 徽章 | 是 |
| components/ui/Skeleton | 骨架加载 | 是 |

### 6.2 自定义组件

| 组件路径 | 描述 |
|-----------|----------|
| components/TextureCard | 纹理卡片 | 显示缩略图、收藏、下载按钮 |
| components/StyleCategory | 风格分类选择器 | 分类图标+展开子菜单 |
| components/StyleOption | 风格选项 | 预览小图+名称+点击选择 |
| components/ResolutionOption | 分辨率选择器 | 1K/2K/4K/8K按钮组 |
| components/ParameterSlider | 参数滑块 | 粗糙度、细节等级 |
| components/Preview3D | 3D预览组件 | Three.js+OrbitControls+Sphere |
| components/PromptInput | 多行文本输入区 | textarea+自动调整高度 |
| components/GenerationProgress | 生成进度指示器 | 进度条+百分比 |
| components/SeamlessHighlight | 接缝高亮 | Canvas叠加层 |
| components/CreditDisplay | 信用额度显示 | 剩余/总量 |

### 6.3 页面组件结构

```
app/
├── dashboard/
│   ├── layout.tsx       # 仪表盘布局
│   ├── page.tsx         # 生成页面组件
│   ├── library.tsx      # 纹理库页面
│   ├── templates.tsx    # 风格模板页面
│   ├── history.tsx      # 生成历史页面
│   └── settings.tsx     # 设置页面
│
├── components/
│   ├── TextureCard.tsx    # 纹理卡片
│   ├── StyleCategory.tsx   # 风格分类
│   ├── StyleOption.tsx    # 风格选项
│   ├── ResolutionOption.tsx # 分辨率选择
│   ├── ParameterSlider.tsx   # 参数滑块
│   ├── Preview3D.tsx         # 3D预览
│   ├── PromptInput.tsx        # 提示词输入
│   ├── GenerationProgress.tsx # 生成进度
│   ├── SeamlessnessOverlay.tsx # 接缝高亮
│   ├── CreditDisplay.tsx     # 信用显示
│   └── lib/
│       ├── useTextureGeneration.ts  # 纹理生成hook
│       └── useWebGL.tsx         # WebGL上下文
├── auth/
│   ├── layout.tsx       # 认证布局
│   ├── page.tsx         # 注册页面
│   ├── login-form.tsx   # 登录表单
│   └── lib/
│       └── providers/       # 第三方登录
├── pricing/
│   ├── page.tsx         # 定价页面
│   └── lib/
│       └── tiers.tsx       # 定价方案
└── public/
│   ├── page.tsx         # 定价公开页
│   └── lib/
│       └── features.tsx     # 功能对比
└── api/
│   ├── docs.tsx         # API文档
│   └── middleware/
│       └── auth.tsx         # API认证中间件
│       └── rate-limit.tsx  # 速率限制
│       └── queue.tsx           # 任务队列
└── landing/
│   ├── page.tsx         # 首页
│   └── components/
│       └── Hero.tsx         # 首页英雄区
│       └── ValueProp.tsx      # 价值主张卡片
│       └── FeaturePreview.tsx  # 功能预览
│       └── SocialProof.tsx   # 社交证明
└── lib/
│       └── texture-cards.tsx # 纹理卡片展示
└── public/
│   ├── page.tsx         # 博客
│   └── components/
│           └── PricingTable.tsx  # 定价对比表
└── docs/
│       ├── page.tsx         # 帮助文档
│       └── guides/
│           ├── quick-start.tsx    # 快速开始指南
│           └── api-integration.tsx # API集成文档
└── lib/
│               └── GuideSection.tsx  # 指南组件
```

---

## 七、部署架构

### 7.1 部署环境

```
┌─────────────────────────────────────────────────────────────────┐
│                         Cloudflare Workers (边缘)                     │
├─────────────────────────────────────────────────────────────────────┤
│                 Vercel / Railway / Fly.io (后端+API)          │
├─────────────────────────────────────────────────────────────────────┤
│                         AWS S3 (存储)                              │
├─────────────────────────────────────────────────────────────────────┤
│                 Replicate (AI模型)                        │
├─────────────────────────────────────────────────────────────────────┤
│                   PostgreSQL (数据库)                         │
├─────────────────────────────────────────────────────────────────────┤
│                   Redis (缓存+队列)                       │
├─────────────────────────────────────────────────────────────────────┤
│                Stripe (支付)                             │
├─────────────────────────────────────────────────────────────────────┤
└───────────────────────────────────────────────────────────────────┘
```

### 7.2 环境变量配置

```env
# Next.js
NEXT_PUBLIC_APP_URL=https://texturegen.example.com
NEXT_PUBLIC_API_URL=https://api.texturegen.example.com/v1

# 数据库
DATABASE_URL=postgresql://user:pass@db.example.com:5432/texturegen
REDIS_URL=redis://redis.example.com:6379
STRIPE_SECRET_KEY=sk_test_live_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
STRIPE_WEBHOOK_SECRET_KEY=wh_test_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
REPLICATE_API_KEY=r8_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxx

# AI模型
REPLICATE_MODEL_ID=stability-ai/stable-diffusion-xl
FLUX_MODEL_ID=black-forestlabs/flux-pro

# AWS S3
AWS_S3_BUCKET=texturegen-production
AWS_S3_REGION=us-east-1
AWS_CLOUDFRONT_URL=https://d1234567890.cloudfront.net

# 订阅定价
SUBSCRIPTION_TIERS=free,basic,pro,team,enterprise
PRICING=19,49,99,199
CREDITS_PER_MONTH=10,100,500,1000
```

---

## 八、实施路线图

### 8.1 开发阶段规划

#### 第一阶段：MVP（4-6周）

**目标**: 最小可行产品，验证核心假设

| 任务 | 优先级 | 预计时间 | 工作量 |
|------|--------|--------|--------|----------|
| 项目初始化 | P0 | 1周 | Next.js项目搭建 |
| 数据库设计 | P0 | 3天 | PostgreSQL表结构设计 |
| 认证系统 | P1 | 2周 | NextAuth.js集成 |
| 订阅系统 | P2 | 1周 | Clerk集成 |
| 支付集成 | P2 | 1周 | Stripe配置 |
| 前端UI框架 | P1 | 1周 | React+Tailwind+shadcn |
| 首页开发 | P2 | 1周 | 市场组件 |
| 仪表盘布局 | P3 | 1周 | Framer Motion添加 |
| 核心功能1: 生成 | P3 | 1周 | 文本到纹理+基础PBR |
| 核心功能2: 预览 | P3 | 3天 | 2D预览组件 |
| 核心功能3: 库存 | P2 | 2天 | 纹理库+历史记录 |
| 核心功能4: 用户系统 | P3 | 2天 | 账户+设置页面 |
| 核心功能5: 免费限制 | P3 | 2天 | 信用系统实现 |
| AI模型集成 | P3 | 1周 | Replicate API接入 |
| API开发 | P3 | 1周 | Next.js API路由 |
| 文件存储 | P3 | 3天 | AWS S3集成 |
| 测试 | P1 | 1周 | 单元测试+集成测试 |

#### 第二阶段：增强功能（6-8周）

**目标**: 基于用户反馈优化和扩展功能

| 任务 | 优先级 | 预计时间 |
|------|--------|--------|----------|
| 增强功能1 | P1 | 1周 | 参考图像输入+风格迁移 |
| 增强功能2 | P1 | 1周 | 实时3D预览优化 |
| 增强功能3 | P2 | 2周 | 高级PBR贴图 |
| 增强功能4 | P2 | 2周 | 批量生成+变体控制 |
| 增强功能5 | P2 | 2周 | 纹理管理+收藏系统 |
| 增强功能6 | P3 | 3周 | 提示词模板+历史 |

#### 第三阶段：规模化（12周+）

**目标**: 支持高并发和企业客户

| 任务 | 优先级 |
|------|--------|----------|----------|
| API架构优化 | P1 | 消息队列（BullMQ） |
| 企业功能 | P2 | 5用户席、团队协作 |
| API开放 | P3 | 3周 | 开放API密钥管理 |
| 高级分析 | P4 | 4周 | 使用数据分析、生成热力图 |
| 自定义训练 | P4 | 4周 | LoRA训练功能 |

---

## 九、安全考虑

### 9.1 认证与授权

| 安全领域 | 实施措施 |
|----------|----------|
| 用户认证 | NextAuth.js + PostgreSQL |
| API认证 | API密钥验证（x-api-key） |
| 文件防盗 | S3预签名URL，短期有效 |
| 速率限制 | Redis滑动窗口，IP限流 |
| 内容过滤 | 禁用词过滤、NSFW图像检测 |
| 滥用监控 | 生成历史记录，异常检测 |

### 9.2 数据隐私

| 数据处理 | 符合GDPR要求 |
|----------|----------|
| 数据最小化 | 只收集必要信息（邮箱、公司） |
| 删除权 | 用户可删除自己的纹理和账户 |
| 数据导出 | 用户可下载自己的数据（JSON格式） |

---

## 十、技术债务管理

### 10.1 可扩展性设计

| 层次 | 扩展策略 |
|----------|----------|
| 配置化 | 风格模板、定价方案使用配置 |
| 插件化 | 未来支持新的AI模型供应商 |
| 队列支持 | 为不同分辨率和质量需求预留 |

---

## 十、监控与分析

### 11.1 关键指标

| 指标类别 | 具体指标 | 目标值 |
|----------|----------|----------|
| 转化率 | 免费用户→付费转化率 | >3% |
| 留存率 | 月度活跃用户 | >30% |
| 使用频率 | 平均每周生成次数 | >10次 |
| 平均生成时间 | <30秒 |
| 接缝成功率 | >95%（无缝纹理比例） |
| 订阅续费 | 月度续费率 | >60% |

### 11.2 数据收集策略

| 前端分析 | 用户行为事件追踪（点击、停留、生成偏好）
| A/B测试 | 功能测试不同提示词模板效果 |
| 热力图 | 最受欢迎的纹理和风格分类 |
| 用户反馈 | 生成后满意度评分、功能建议收集

---

## 十一、营销与增长策略

### 12.1 获客策略

| 策略 | 描述 |
|----------|----------|
| 内容营销 | 博客：纹理生成技巧、3D游戏开发指南 | SEO：纹理生成关键词优化 |
| 社交媒体 | YouTube教程：如何使用纹理、作品展示 | Twitter：每日纹理灵感、功能更新 |
| 社区 | Reddit r/texturegeneration、Discord服务器、3D游戏开发者社区 |
| 合作伙伴 | Unity Asset Store推广、Unreal Marketplace推广 |

### 12.2 定价心理学应用

| 锚定效应 | 先展示企业版($199)，使专业版($49)显得合理 |
| 价值阶梯 | 三级定价明确价值差异 |
| 免费值 | 每月10张免费纹理=约$0.49/张价值，建立"免费尝鲜"感知 |

---

## 十二、附录

### 13.1 技术栈清单

| 类别 | 技术 | 版本 |
|----------|----------|--------|
| 前端框架 | Next.js 15, React 19, TypeScript 5 |
| 样式系统 | Tailwind CSS 3.4, shadcn/ui 0.7 |
| UI组件 | shadcn/ui 0.7（Card、Button、Modal等） |
| 动画 | Framer Motion |
| 3D渲染 | Three.js, React Three Fiber |
| 表单 | React Hook Form |
| 数据库 | Prisma ORM |
| 认证 | NextAuth.js |
| 支付 | Stripe (Elements) |
| 状态管理 | Zustand + React Query |
| 通知 | Socket.io Client |
| API客户端 | ky, tRPC |

### 13.2 命令行脚本

```bash
# 开发环境启动
npm install

# 数据库迁移
npx prisma db push

# 环境变量配置
cp .env.example .env.local
```

---

**文档版本**: v1.0
**最后更新**: 2026年1月15日
