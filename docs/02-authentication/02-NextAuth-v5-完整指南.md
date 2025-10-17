# NextAuth.js v5 (Auth.js) 完整指南

本文档详细讲解如何在 Next.js 15 项目中配置和使用 NextAuth.js v5 (Auth.js)。

> **重要提示:** NextAuth.js v5 目前处于 beta 阶段,需要使用 `next-auth@beta` 安装。

---

## 快速开始

### 1. 安装

```bash
pnpm add next-auth@beta
```

如果需要使用数据库:

```bash
# Prisma 适配器
pnpm add @auth/prisma-adapter @prisma/client
pnpm add -D prisma

# 密码哈希
pnpm add bcryptjs
pnpm add -D @types/bcryptjs

# 表单验证
pnpm add zod
```

### 2. 生成密钥

```bash
openssl rand -base64 32
```

将生成的密钥添加到 `.env`:

```bash
# .env
AUTH_SECRET="your-generated-secret-key-here"
```

### 3. 创建配置文件

**重要:** v5 的配置文件位置和结构与 v4 不同!

---

## 核心配置文件

### 文件结构

```
project/
├── auth.ts          # ← 主配置文件(新位置!)
├── auth.config.ts   # ← 回调配置(可选但推荐)
├── middleware.ts    # ← 中间件
└── app/
    └── api/
        └── auth/
            └── [...nextauth]/
                └── route.ts  # ← API 路由
```

### auth.ts - 主配置

```typescript
// auth.ts (项目根目录)
import NextAuth from "next-auth"
import type { NextAuthConfig } from "next-auth"
import Credentials from "next-auth/providers/credentials"
import GitHub from "next-auth/providers/github"
import Google from "next-auth/providers/google"

/**
 * NextAuth.js v5 配置
 * 文档: https://authjs.dev
 */
export const authConfig: NextAuthConfig = {
  // 1. Providers - 认证提供者
  providers: [
    // GitHub OAuth
    GitHub({
      clientId: process.env.AUTH_GITHUB_ID!,
      clientSecret: process.env.AUTH_GITHUB_SECRET!,
    }),

    // Google OAuth
    Google({
      clientId: process.env.AUTH_GOOGLE_ID!,
      clientSecret: process.env.AUTH_GOOGLE_SECRET!,
    }),

    // 用户名密码登录
    Credentials({
      // 登录表单字段
      credentials: {
        email: { label: "邮箱", type: "email" },
        password: { label: "密码", type: "password" }
      },

      // 验证逻辑
      async authorize(credentials) {
        // 1. 验证输入(使用 zod)
        const parsedCredentials = z
          .object({ email: z.string().email(), password: z.string().min(6) })
          .safeParse(credentials)

        if (!parsedCredentials.success) {
          return null // 验证失败
        }

        const { email, password } = parsedCredentials.data

        // 2. 查询用户
        const user = await db.user.findUnique({ where: { email } })
        if (!user) {
          return null // 用户不存在
        }

        // 3. 验证密码
        const passwordsMatch = await bcrypt.compare(password, user.password)
        if (!passwordsMatch) {
          return null // 密码错误
        }

        // 4. 返回用户对象
        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role, // 自定义字段
        }
      },
    }),
  ],

  // 2. 页面配置
  pages: {
    signIn: '/login',      // 自定义登录页
    signOut: '/logout',    // 自定义登出页
    error: '/auth/error',  // 错误页面
    newUser: '/welcome',   // 新用户欢迎页
  },

  // 3. Session 策略
  session: {
    strategy: "jwt", // 使用 JWT (推荐)
    // strategy: "database", // 或使用数据库
    maxAge: 30 * 24 * 60 * 60, // 30 天(秒)
  },

  // 4. 其他配置
  trustHost: true, // 信任 HOST 头(Vercel 部署需要)
}

// 导出 auth 相关函数
export const { auth, handlers, signIn, signOut } = NextAuth(authConfig)
```

### auth.config.ts - 回调配置(关键!)

**为什么要单独文件?**

如果你在中间件中使用 `req.auth` 访问会话,回调函数必须在 `auth.config.ts` 中定义!

```typescript
// auth.config.ts
import type { NextAuthConfig } from "next-auth"

/**
 * NextAuth 回调配置
 * ⚠️ 重要:如果在中间件中使用 req.auth,回调必须在这里定义!
 */
export const authConfig: NextAuthConfig = {
  // ... 其他配置可以省略

  callbacks: {
    /**
     * JWT 回调
     * 在创建 JWT 或更新 JWT 时调用
     * 用于向 JWT 添加自定义数据
     */
    async jwt({ token, user, account, profile, trigger }) {
      // 首次登录时,user 对象会传入
      if (user) {
        token.userId = user.id
        token.role = user.role // 自定义字段:用户角色
      }

      // 用户更新资料时(调用 update 方法)
      if (trigger === "update") {
        // 从数据库重新获取用户信息
        const updatedUser = await db.user.findUnique({
          where: { id: token.userId },
        })
        if (updatedUser) {
          token.name = updatedUser.name
          token.role = updatedUser.role
        }
      }

      return token
    },

    /**
     * Session 回调
     * 在创建 session 对象时调用
     * 用于向客户端暴露的 session 添加数据
     */
    async session({ session, token, user }) {
      // 使用 JWT 策略时,从 token 获取数据
      if (token) {
        session.user.id = token.userId as string
        session.user.role = token.role as string
      }

      // 使用 database 策略时,从 user 获取数据
      if (user) {
        session.user.id = user.id
        session.user.role = user.role
      }

      return session
    },

    /**
     * Authorized 回调
     * 在中间件中自动调用,决定是否允许访问
     */
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user
      const isOnDashboard = nextUrl.pathname.startsWith('/dashboard')
      const isOnAdmin = nextUrl.pathname.startsWith('/admin')

      // 未登录且访问受保护路由
      if (!isLoggedIn && (isOnDashboard || isOnAdmin)) {
        return false // 触发重定向到登录页
      }

      // 已登录但不是管理员,访问管理员路由
      if (isOnAdmin && auth?.user?.role !== 'admin') {
        return false // 触发重定向
      }

      return true // 允许访问
    },

    /**
     * Redirect 回调
     * 控制登录/登出后的重定向行为
     */
    async redirect({ url, baseUrl }) {
      // 允许相对路径的回调 URL
      if (url.startsWith("/")) return `${baseUrl}${url}`

      // 允许同域名的回调 URL
      else if (new URL(url).origin === baseUrl) return url

      // 默认重定向到首页
      return baseUrl
    },

    /**
     * SignIn 回调
     * 控制是否允许登录
     */
    async signIn({ user, account, profile, email, credentials }) {
      // 示例:只允许特定域名的邮箱
      if (account?.provider === "google") {
        return user.email?.endsWith("@example.com") ?? false
      }

      // 示例:检查用户是否被封禁
      const dbUser = await db.user.findUnique({ where: { id: user.id } })
      if (dbUser?.banned) {
        return false // 拒绝登录
      }

      return true // 允许登录
    },
  },
}
```

### 整合配置

```typescript
// auth.ts
import NextAuth from "next-auth"
import { authConfig } from "./auth.config" // 导入回调配置

// 合并配置
export const { auth, handlers, signIn, signOut } = NextAuth({
  ...authConfig,
  // 在这里可以添加其他配置(如 Providers)
})
```

---

## API 路由设置

```typescript
// app/api/auth/[...nextauth]/route.ts
import { handlers } from "@/auth"

/**
 * NextAuth API 路由处理器
 * 处理所有认证相关的 API 请求
 */
export const { GET, POST } = handlers
```

**就这么简单!** v5 大大简化了 API 路由配置。

---

## 中间件集成

### 方式 1:直接导出(简单)

```typescript
// middleware.ts
export { auth as middleware } from "@/auth"

// 配置匹配路径
export const config = {
  matcher: ['/dashboard/:path*', '/profile/:path*', '/admin/:path*'],
}
```

### 方式 2:自定义逻辑(推荐)

```typescript
// middleware.ts
import { auth } from "@/auth"
import { NextResponse } from "next/server"

/**
 * 认证中间件
 * 保护需要登录的路由
 */
export default auth((req) => {
  const { nextUrl } = req
  const isLoggedIn = !!req.auth

  // 定义路由规则
  const isPublicRoute = nextUrl.pathname.startsWith('/login') ||
                        nextUrl.pathname.startsWith('/register')
  const isProtectedRoute = nextUrl.pathname.startsWith('/dashboard') ||
                           nextUrl.pathname.startsWith('/profile')
  const isAdminRoute = nextUrl.pathname.startsWith('/admin')

  // 未登录用户访问受保护路由
  if (!isLoggedIn && isProtectedRoute) {
    const loginUrl = new URL('/login', nextUrl.origin)
    loginUrl.searchParams.set('callbackUrl', nextUrl.pathname)
    return NextResponse.redirect(loginUrl)
  }

  // 已登录用户访问公开路由(如登录页)
  if (isLoggedIn && isPublicRoute) {
    return NextResponse.redirect(new URL('/dashboard', nextUrl.origin))
  }

  // 管理员路由检查
  if (isAdminRoute && req.auth?.user?.role !== 'admin') {
    return NextResponse.redirect(new URL('/403', nextUrl.origin))
  }

  // 允许访问
  return NextResponse.next()
})

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
}
```

---

## 在代码中使用

### 1. 服务端组件

```typescript
// app/dashboard/page.tsx
import { auth } from "@/auth"
import { redirect } from "next/navigation"

export default async function DashboardPage() {
  // 获取会话
  const session = await auth()

  // 检查登录状态
  if (!session) {
    redirect('/login')
  }

  return (
    <div>
      <h1>欢迎, {session.user?.name}!</h1>
      <p>邮箱: {session.user?.email}</p>
      <p>角色: {session.user?.role}</p>
    </div>
  )
}
```

### 2. API 路由

```typescript
// app/api/profile/route.ts
import { auth } from "@/auth"
import { NextResponse } from "next/server"

export async function GET(request: Request) {
  // 获取会话
  const session = await auth()

  // 检查认证
  if (!session) {
    return NextResponse.json({ error: '未授权' }, { status: 401 })
  }

  // 返回用户数据
  return NextResponse.json({
    user: session.user,
  })
}
```

### 3. 客户端组件

```typescript
// app/components/UserMenu.tsx
'use client'

import { useSession } from "next-auth/react"

export function UserMenu() {
  // 获取会话(客户端)
  const { data: session, status } = useSession()

  if (status === "loading") {
    return <div>加载中...</div>
  }

  if (status === "unauthenticated") {
    return <a href="/login">登录</a>
  }

  return (
    <div>
      <p>你好, {session?.user?.name}</p>
      <button onClick={() => signOut()}>登出</button>
    </div>
  )
}
```

### 4. Server Actions

```typescript
// app/actions/profile.ts
'use server'

import { auth } from "@/auth"
import { revalidatePath } from "next/cache"

export async function updateProfile(formData: FormData) {
  // 获取会话
  const session = await auth()

  if (!session) {
    throw new Error('未授权')
  }

  // 更新用户资料
  const name = formData.get('name') as string
  await db.user.update({
    where: { id: session.user.id },
    data: { name },
  })

  // 重新验证页面
  revalidatePath('/profile')
}
```

---

## 登录/登出功能

### 登录页面

```typescript
// app/login/page.tsx
import { signIn } from "@/auth"
import { redirect } from "next/navigation"

export default function LoginPage() {
  return (
    <div>
      <h1>登录</h1>

      {/* Credentials 登录表单 */}
      <form
        action={async (formData) => {
          'use server'
          try {
            await signIn('credentials', {
              email: formData.get('email'),
              password: formData.get('password'),
              redirectTo: '/dashboard',
            })
          } catch (error) {
            // 处理错误
            redirect('/login?error=Invalid credentials')
          }
        }}
      >
        <input name="email" type="email" placeholder="邮箱" required />
        <input name="password" type="password" placeholder="密码" required />
        <button type="submit">登录</button>
      </form>

      {/* OAuth 登录按钮 */}
      <form
        action={async () => {
          'use server'
          await signIn('github', { redirectTo: '/dashboard' })
        }}
      >
        <button type="submit">使用 GitHub 登录</button>
      </form>

      <form
        action={async () => {
          'use server'
          await signIn('google', { redirectTo: '/dashboard' })
        }}
      >
        <button type="submit">使用 Google 登录</button>
      </form>
    </div>
  )
}
```

### 登出功能

```typescript
// app/components/LogoutButton.tsx
import { signOut } from "@/auth"

export function LogoutButton() {
  return (
    <form
      action={async () => {
        'use server'
        await signOut({ redirectTo: '/' })
      }}
    >
      <button type="submit">登出</button>
    </form>
  )
}
```

---

## 环境变量

```bash
# .env

# NextAuth Secret (必需)
AUTH_SECRET="your-generated-secret-here"

# GitHub OAuth
AUTH_GITHUB_ID="your-github-client-id"
AUTH_GITHUB_SECRET="your-github-client-secret"

# Google OAuth
AUTH_GOOGLE_ID="your-google-client-id"
AUTH_GOOGLE_SECRET="your-google-client-secret"

# 数据库 URL (如果使用数据库)
DATABASE_URL="postgresql://user:password@localhost:5432/mydb"
```

---

## TypeScript 类型扩展

扩展 NextAuth 类型以包含自定义字段:

```typescript
// types/next-auth.d.ts
import { DefaultSession } from "next-auth"

declare module "next-auth" {
  /**
   * 扩展 session.user 类型
   */
  interface Session {
    user: {
      id: string
      role: string // 自定义字段
    } & DefaultSession["user"]
  }

  /**
   * 扩展 user 类型
   */
  interface User {
    role: string // 自定义字段
  }
}

declare module "next-auth/jwt" {
  /**
   * 扩展 JWT 类型
   */
  interface JWT {
    userId: string
    role: string
  }
}
```

---

## 常见问题

### Q: 中间件中 req.auth 为 undefined?

**原因:** 回调函数在 `auth.ts` 中定义,而不是 `auth.config.ts`。

**解决:** 将 `callbacks` 移到 `auth.config.ts` 中。

### Q: 如何刷新会话?

```typescript
'use client'

import { useSession } from "next-auth/react"

export function ProfileForm() {
  const { data: session, update } = useSession()

  async function handleSubmit(formData: FormData) {
    // 更新数据库
    await updateProfile(formData)

    // 刷新会话
    await update()
  }

  return <form onSubmit={handleSubmit}>...</form>
}
```

### Q: 如何在中间件中访问数据库?

**不推荐!** 中间件应保持轻量。可以在 `authorize` 或 `signIn` 回调中查询数据库。

---

## 下一步

- [**中间件认证实战**](./03-中间件认证实战.md) - 实战路由保护
- [**RBAC 角色访问控制**](./04-RBAC-角色访问控制.md) - 实现角色系统

## 参考资源

- [NextAuth.js v5 官方文档](https://authjs.dev/)
- [迁移到 v5 指南](https://authjs.dev/getting-started/migrating-to-v5)
- [Next.js 15 认证教程](https://nextjs.org/learn/dashboard-app/adding-authentication)
