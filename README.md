# Next.js 中间件深度学习项目

> 🎓 全面学习 Next.js 15.5 中间件 + NextAuth.js v5 认证 + next-intl 国际化

## 📖 项目介绍

这是一个专门用于深度学习 Next.js 中间件的实战项目,涵盖从基础概念到高级应用的完整知识体系。

**学习目标:**
- ✅ 掌握 Next.js 中间件的核心概念和 API
- ✅ 学会使用 NextAuth.js v5 实现完整的认证系统
- ✅ 掌握 next-intl 国际化最佳实践
- ✅ 了解 API 限流、安全防护等高级主题
- ✅ 通过实战项目巩固学习成果

---

## 🛠️ 技术栈

### 核心技术(2025年10月最新版本)

| 技术 | 版本 | 用途 |
|------|------|------|
| **Next.js** | 15.5.5 | React 框架,支持 Node.js middleware |
| **React** | 19.1.0 | UI 库 |
| **TypeScript** | 5+ | 类型安全 |
| **Tailwind CSS** | 4.0 | 样式框架 |

### 学习重点

| 库 | 版本 | 用途 |
|-----|------|------|
| **NextAuth.js** | v5.0.0-beta | 认证系统(Auth.js) |
| **next-intl** | 4.3.12 | 国际化(i18n) |
| **@upstash/ratelimit** | 最新 | API 限流 |
| **zod** | 最新 | 表单验证 |
| **bcryptjs** | 最新 | 密码哈希 |

---

## 🚀 快速开始

### 1. 安装依赖

```bash
pnpm install
```

### 2. 启动开发服务器

```bash
pnpm dev
```

### 3. 访问应用

打开浏览器访问 [http://localhost:3000](http://localhost:3000)

---

## 📚 学习路线

> 💡 **开始前:** 建议先阅读 [快速开始指南](docs/00-快速开始.md),5分钟快速体验项目功能!

### 阶段1:理论学习(docs/)

#### 模块1:中间件核心概念

📂 **docs/01-middleware-core/**

- [x] [01-基础概念.md](docs/01-middleware-core/01-基础概念.md) - 什么是中间件、执行时机、应用场景
- [x] [02-API完全指南.md](docs/01-middleware-core/02-API完全指南.md) - NextRequest/NextResponse API 详解
- [x] [03-运行时选择.md](docs/01-middleware-core/03-运行时选择.md) - Edge vs Node.js Runtime

#### 模块2:认证与授权

📂 **docs/02-authentication/**

- [x] [01-认证基础.md](docs/02-authentication/01-认证基础.md) - 认证 vs 授权、会话管理策略
- [x] [02-NextAuth-v5-完整指南.md](docs/02-authentication/02-NextAuth-v5-完整指南.md) - NextAuth.js v5 完整配置

#### 模块3:国际化

📂 **docs/03-internationalization/**

- [x] [01-i18n-核心概念.md](docs/03-internationalization/01-i18n-核心概念.md) - next-intl 基础、URL 策略、语言检测

#### 模块4:安全防护

📂 **docs/04-security/**

- [x] [01-综合安全指南.md](docs/04-security/01-综合安全指南.md) - 限流、CSRF、安全响应头、Bot 检测

---

### 阶段2:实战项目(src/)

#### 实战1:基础中间件 ✅ (当前激活)

**难度:** ⭐ 基础

**学习内容:**
- 请求日志记录
- 自定义响应头
- 路由重定向
- 查询参数处理

**文件:**
- [src/middleware.ts](src/middleware.ts) - 中间件主文件
- [src/app/page.tsx](src/app/page.tsx) - 首页(测试链接)
- [src/app/test/page.tsx](src/app/test/page.tsx) - 测试页面

**测试方法:**
1. 运行 `pnpm dev`
2. 访问 http://localhost:3000
3. 点击测试链接并观察:
   - 控制台日志输出
   - URL 变化
   - 浏览器开发者工具中的响应头

---

#### 实战2:NextAuth v5 认证系统 🚧 (即将推出)

**难度:** ⭐⭐⭐ 核心

**学习内容:**
- NextAuth.js v5 完整配置
- Credentials + OAuth 多种登录方式
- 基于角色的访问控制(RBAC)
- 会话管理与刷新
- 中间件认证检查

**依赖安装:**
```bash
pnpm add next-auth@beta @auth/prisma-adapter
pnpm add @prisma/client bcryptjs zod
pnpm add -D prisma @types/bcryptjs
```

**文件结构:**
```
auth.ts              # NextAuth 核心配置
auth.config.ts       # 回调配置
middleware.ts        # 认证中间件
app/auth/            # 登录/注册页面
app/dashboard/       # 受保护路由
app/admin/           # 管理员路由
```

---

#### 实战3:next-intl 国际化系统 🚧 (即将推出)

**难度:** ⭐⭐ 中级

**学习内容:**
- next-intl 4.3 完整配置
- 中间件语言检测
- 翻译文件组织
- 语言切换器
- SEO 优化(hreflang)

**依赖安装:**
```bash
pnpm add next-intl
```

**文件结构:**
```
i18n/routing.ts           # 路由配置
middleware.ts             # 语言检测中间件
messages/zh-CN.json       # 中文翻译
messages/en-US.json       # 英文翻译
app/[locale]/layout.tsx   # 国际化布局
```

**支持语言:**
- 🇨🇳 简体中文 (zh-CN)
- 🇺🇸 美式英语 (en-US)
- 🇯🇵 日语 (ja-JP)

---

#### 实战4:安全防护系统 🚧 (即将推出)

**难度:** ⭐⭐⭐ 高级

**学习内容:**
- API 限流(滑动窗口算法)
- 安全响应头配置
- CSRF 防护
- Bot 检测
- IP 黑名单/白名单

**依赖安装:**
```bash
pnpm add @upstash/ratelimit @upstash/redis
```

**环境变量:**
```bash
UPSTASH_REDIS_REST_URL="..."
UPSTASH_REDIS_REST_TOKEN="..."
```

---

#### 实战5:终极综合项目 🚧 (即将推出)

**难度:** ⭐⭐⭐⭐ 专家

**学习内容:**
- 整合所有功能:认证 + 国际化 + 安全
- 中间件链式组合模式
- 生产级配置与优化
- 完整的用户体验

---

## 📁 项目结构

```
next-middleware/
├── docs/                          # 📚 理论文档
│   ├── 01-middleware-core/        # 中间件核心
│   ├── 02-authentication/         # 认证与授权
│   ├── 03-internationalization/   # 国际化
│   ├── 04-security/               # 安全防护
│   └── 05-advanced/               # 高级主题
│
├── src/
│   ├── middleware.ts              # 🎯 中间件主文件
│   ├── app/                       # Next.js App Router
│   │   ├── page.tsx               # 首页
│   │   └── test/                  # 测试页面
│   └── lib/                       # 工具库(将添加)
│
├── README.md                      # 本文件
└── package.json                   # 依赖配置
```

---

## 🎯 学习建议

### 1. 循序渐进

```
第1天:理论学习
  └─ 阅读 docs/01-middleware-core/ 所有文档
  └─ 理解中间件的执行流程和 API

第2-3天:基础实战
  └─ 运行实战1,测试所有功能
  └─ 修改代码,添加自己的逻辑
  └─ 阅读 src/middleware.ts 中的注释

第4-7天:认证系统
  └─ 阅读 docs/02-authentication/
  └─ 实战2:实现认证系统
  └─ 理解 JWT vs Session

第8-10天:国际化
  └─ 阅读 docs/03-internationalization/
  └─ 实战3:实现多语言支持
  └─ 学习 ICU Message Format

第11-14天:安全防护
  └─ 阅读 docs/04-security/
  └─ 实战4:实现限流和安全头
  └─ 理解常见攻击与防护

第15-21天:综合项目
  └─ 实战5:整合所有功能
  └─ 优化性能和用户体验
  └─ 部署到 Vercel
```

### 2. 动手实践

- ✅ 不要只看文档,一定要运行代码
- ✅ 尝试修改参数,观察变化
- ✅ 使用浏览器开发者工具调试
- ✅ 查看控制台日志输出

### 3. 深入理解

- ✅ 理解每个 API 的用途和参数
- ✅ 对比不同方案的优劣
- ✅ 思考在自己项目中的应用场景
- ✅ 查阅官方文档获取更多信息

---

## 🔧 常用命令

```bash
# 开发
pnpm dev              # 启动开发服务器
pnpm build            # 构建生产版本
pnpm start            # 运行生产服务器
pnpm lint             # 代码检查

# 数据库(当添加 Prisma 后)
npx prisma generate   # 生成 Prisma Client
npx prisma db push    # 推送 schema 到数据库
npx prisma studio     # 打开数据库管理界面
```

---

## 🌟 代码规范

本项目的代码特点:

1. **详细的中文注释** - 每个关键点都有说明
2. **类型安全** - 完整的 TypeScript 类型定义
3. **最佳实践** - 遵循 Next.js 和社区推荐
4. **实际可运行** - 所有示例都经过测试
5. **由浅入深** - 从简单到复杂,循序渐进

---

## 📖 参考资源

### 官方文档

- [Next.js 15.5 文档](https://nextjs.org/docs)
- [Next.js 中间件](https://nextjs.org/docs/app/building-your-application/routing/middleware)
- [NextAuth.js v5](https://authjs.dev/)
- [next-intl 官方文档](https://next-intl.dev/)

### 学习资源

- [Next.js 15.5 发布说明](https://nextjs.org/blog/next-15-5)
- [Edge Runtime 文档](https://edge-runtime.vercel.app/)
- [OWASP 安全指南](https://owasp.org/www-project-top-ten/)

---

## 💡 常见问题

### Q: 中间件日志没有输出?

**A:** 检查:
1. 确保访问的路径匹配 `matcher` 配置
2. 查看服务器控制台(而不是浏览器控制台)
3. 确认 `pnpm dev` 正在运行

### Q: 如何查看自定义响应头?

**A:**
1. 打开浏览器开发者工具(F12)
2. 切换到 Network 标签
3. 选择任意请求
4. 查看 Headers 部分的 Response Headers

### Q: 中间件修改后没生效?

**A:**
1. 保存文件后等待 Hot Reload
2. 刷新浏览器页面
3. 如果还是不行,重启开发服务器(`Ctrl+C` 然后 `pnpm dev`)

### Q: 如何切换到下一个实战项目?

**A:**
1. 完成当前项目的学习和测试
2. 阅读下一个项目的理论文档
3. 按照 README 中的说明安装依赖
4. 修改或创建新的中间件文件

---

## 🤝 贡献

这是一个学习项目,欢迎:
- 🐛 报告问题
- 💡 提出建议
- 📖 改进文档
- ✨ 分享学习心得

---

## 📝 许可

本项目仅用于学习目的。

---

## 🎉 开始学习吧!

现在就运行 `pnpm dev`,开始你的 Next.js 中间件学习之旅!

**记住:**
> 💪 动手实践 > 纸上谈兵
>
> 🤔 深入理解 > 浮于表面
>
> 🚀 持续学习 > 一蹴而就

**祝你学习愉快!** 🎓✨
