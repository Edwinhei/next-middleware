# Next.js 中间件 API 完全指南

本文档详细讲解 Next.js 中间件的核心 API:`NextRequest` 和 `NextResponse`,以及 `matcher` 配置。

---

## NextRequest API

`NextRequest` 扩展了 Web 标准的 [Request](https://developer.mozilla.org/en-US/docs/Web/API/Request) API,提供了 Next.js 特有的功能。

### 1. URL 相关

#### nextUrl 属性

```typescript
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  // NextURL 对象 - Next.js 增强的 URL 对象
  const url = request.nextUrl

  console.log('完整 URL:', url.href)        // http://localhost:3000/dashboard?tab=settings
  console.log('路径名:', url.pathname)       // /dashboard
  console.log('查询参数:', url.search)       // ?tab=settings
  console.log('域名:', url.hostname)         // localhost
  console.log('协议:', url.protocol)         // http:
  console.log('端口:', url.port)             // 3000

  return NextResponse.next()
}
```

#### 获取和修改查询参数

```typescript
export function middleware(request: NextRequest) {
  const { searchParams, pathname } = request.nextUrl

  // 获取单个查询参数
  const tab = searchParams.get('tab')        // 'settings'
  const sort = searchParams.get('sort')      // null (如果不存在)

  // 获取所有同名参数
  const tags = searchParams.getAll('tag')    // ['javascript', 'react']

  // 检查参数是否存在
  if (searchParams.has('debug')) {
    console.log('🐛 调试模式已启用')
  }

  // 修改查询参数(创建新 URL)
  const url = request.nextUrl.clone()
  url.searchParams.set('modified', 'true')
  url.searchParams.delete('utm_source')     // 删除跟踪参数

  // 使用修改后的 URL 重写
  return NextResponse.rewrite(url)
}
```

### 2. Cookies 操作

#### 读取 Cookies

```typescript
export function middleware(request: NextRequest) {
  // 方法 1: 获取单个 cookie
  const sessionCookie = request.cookies.get('session')

  if (sessionCookie) {
    console.log('Cookie 名称:', sessionCookie.name)    // 'session'
    console.log('Cookie 值:', sessionCookie.value)     // 'abc123...'
  }

  // 方法 2: 检查 cookie 是否存在
  if (request.cookies.has('theme')) {
    const theme = request.cookies.get('theme')?.value
    console.log('当前主题:', theme) // 'dark' 或 'light'
  }

  // 方法 3: 获取所有 cookies
  const allCookies = request.cookies.getAll()
  allCookies.forEach(cookie => {
    console.log(`${cookie.name}: ${cookie.value}`)
  })

  return NextResponse.next()
}
```

### 3. Headers 操作

#### 读取请求头

```typescript
export function middleware(request: NextRequest) {
  // 获取单个请求头
  const userAgent = request.headers.get('user-agent')
  const acceptLanguage = request.headers.get('accept-language')
  const referer = request.headers.get('referer')

  // 判断设备类型
  const isMobile = /Mobile|Android|iPhone/i.test(userAgent || '')
  console.log('是否移动设备:', isMobile)

  // 判断首选语言
  const preferredLanguage = acceptLanguage?.split(',')[0] || 'en'
  console.log('首选语言:', preferredLanguage)

  // 检查来源
  if (referer) {
    console.log('用户从以下页面跳转:', referer)
  }

  return NextResponse.next()
}
```

#### 常用请求头

| 请求头 | 说明 | 示例值 |
|--------|------|--------|
| `user-agent` | 浏览器标识 | `Mozilla/5.0 (Windows NT 10.0; Win64; x64)...` |
| `accept-language` | 语言偏好 | `zh-CN,zh;q=0.9,en;q=0.8` |
| `referer` | 来源页面 | `https://google.com/` |
| `authorization` | 认证令牌 | `Bearer eyJhbGc...` |
| `content-type` | 内容类型 | `application/json` |
| `x-forwarded-for` | 真实 IP(代理) | `203.0.113.195` |

### 4. 地理位置和 IP

```typescript
export function middleware(request: NextRequest) {
  // 获取客户端 IP (仅 Vercel 部署时可用)
  const ip = request.ip
  console.log('客户端 IP:', ip)

  // 获取地理位置信息 (仅 Vercel 部署时可用)
  const geo = request.geo
  if (geo) {
    console.log('国家:', geo.country)        // 'US'
    console.log('地区:', geo.region)         // 'CA'
    console.log('城市:', geo.city)           // 'San Francisco'
    console.log('纬度:', geo.latitude)       // '37.7749'
    console.log('经度:', geo.longitude)      // '-122.4194'
  }

  // 根据地理位置重定向
  if (geo?.country === 'CN') {
    return NextResponse.redirect('/zh-cn')
  }

  return NextResponse.next()
}
```

**注意:** `ip` 和 `geo` 信息仅在 Vercel 部署时可用,本地开发时为 `undefined`。

### 5. 其他有用属性

```typescript
export function middleware(request: NextRequest) {
  // HTTP 方法
  console.log('请求方法:', request.method)  // GET, POST, PUT, DELETE

  // 请求体 (POST/PUT 请求)
  if (request.method === 'POST') {
    const body = await request.json()
    console.log('请求体:', body)
  }

  // URL 对象 (原始 URL)
  const url = new URL(request.url)
  console.log('原始 URL:', url.href)

  return NextResponse.next()
}
```

---

## NextResponse API

`NextResponse` 扩展了 Web 标准的 [Response](https://developer.mozilla.org/en-US/docs/Web/API/Response) API。

### 1. next() - 继续处理

允许请求继续到下一个中间件或路由。

```typescript
export function middleware(request: NextRequest) {
  console.log('✅ 请求通过中间件')

  // 继续处理,不做任何修改
  return NextResponse.next()
}
```

### 2. redirect() - 重定向

将用户导航到不同的 URL。

```typescript
export function middleware(request: NextRequest) {
  // 场景 1: 未登录重定向到登录页
  const isAuthenticated = request.cookies.has('session')
  if (!isAuthenticated) {
    // 绝对 URL
    return NextResponse.redirect(new URL('/login', request.url))
  }

  // 场景 2: 旧路径重定向到新路径
  if (request.nextUrl.pathname === '/old-page') {
    return NextResponse.redirect(new URL('/new-page', request.url))
  }

  // 场景 3: 规范化 URL (移除尾部斜杠)
  if (request.nextUrl.pathname.endsWith('/') && request.nextUrl.pathname !== '/') {
    const url = request.nextUrl.clone()
    url.pathname = url.pathname.slice(0, -1)
    return NextResponse.redirect(url, 308) // 308 = 永久重定向
  }

  return NextResponse.next()
}
```

**重定向状态码:**
- `307` (默认) - 临时重定向,保持请求方法
- `308` - 永久重定向,保持请求方法
- `301` - 永久重定向,可能改变请求方法
- `302` - 临时重定向,可能改变请求方法

### 3. rewrite() - 重写 URL

显示不同 URL 的内容,但浏览器地址栏不变(用户无感知)。

```typescript
export function middleware(request: NextRequest) {
  // 场景 1: A/B 测试
  const variant = request.cookies.get('variant')?.value
  if (variant === 'B') {
    // 用户看到的是 /product,实际渲染 /product-v2
    return NextResponse.rewrite(new URL('/product-v2', request.url))
  }

  // 场景 2: 国际化路由
  const locale = getLocale(request)
  // 用户访问 /about,实际渲染 /zh-CN/about
  return NextResponse.rewrite(new URL(`/${locale}${request.nextUrl.pathname}`, request.url))

  // 场景 3: 代理外部 API
  if (request.nextUrl.pathname.startsWith('/api/external')) {
    // 代理到外部 API,避免 CORS
    return NextResponse.rewrite('https://external-api.com/data')
  }
}
```

**redirect vs rewrite:**

| 特性 | redirect | rewrite |
|------|----------|---------|
| 浏览器 URL | ✅ 改变 | ❌ 不变 |
| 用户感知 | ✅ 能看到跳转 | ❌ 无感知 |
| SEO | 告诉搜索引擎页面已移动 | 对搜索引擎透明 |
| 用途 | 登录跳转、旧URL迁移 | A/B测试、i18n、代理 |

### 4. json() - 返回 JSON 响应

直接从中间件返回 JSON 数据。

```typescript
export function middleware(request: NextRequest) {
  // 场景 1: API 限流
  if (tooManyRequests) {
    return NextResponse.json(
      { error: '请求过于频繁,请稍后再试' },
      { status: 429 }
    )
  }

  // 场景 2: 认证失败
  const token = request.headers.get('authorization')
  if (!token) {
    return NextResponse.json(
      { error: '未提供认证令牌' },
      { status: 401 }
    )
  }

  // 场景 3: 维护模式
  const isMaintenanceMode = process.env.MAINTENANCE_MODE === 'true'
  if (isMaintenanceMode) {
    return NextResponse.json(
      {
        error: '系统维护中',
        message: '预计 2 小时后恢复',
        retryAfter: 7200
      },
      {
        status: 503,
        headers: {
          'Retry-After': '7200'
        }
      }
    )
  }

  return NextResponse.next()
}
```

### 5. 设置响应头

```typescript
export function middleware(request: NextRequest) {
  // 方法 1: 在 next() 上设置
  const response = NextResponse.next()

  // 添加单个响应头
  response.headers.set('X-Custom-Header', 'my-value')
  response.headers.set('X-Request-ID', crypto.randomUUID())

  // 删除响应头
  response.headers.delete('X-Powered-By')

  // 方法 2: 在 redirect/rewrite 上设置
  const redirectResponse = NextResponse.redirect('/login')
  redirectResponse.headers.set('X-Redirect-Reason', 'Not authenticated')

  return response
}
```

#### 常用安全响应头

```typescript
export function middleware(request: NextRequest) {
  const response = NextResponse.next()

  // 1. 防止点击劫持
  response.headers.set('X-Frame-Options', 'DENY')

  // 2. 防止 MIME 类型嗅探
  response.headers.set('X-Content-Type-Options', 'nosniff')

  // 3. XSS 保护
  response.headers.set('X-XSS-Protection', '1; mode=block')

  // 4. 内容安全策略
  response.headers.set(
    'Content-Security-Policy',
    "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline';"
  )

  // 5. 强制 HTTPS
  response.headers.set(
    'Strict-Transport-Security',
    'max-age=31536000; includeSubDomains'
  )

  // 6. Referrer 策略
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')

  // 7. 权限策略
  response.headers.set(
    'Permissions-Policy',
    'camera=(), microphone=(), geolocation=()'
  )

  return response
}
```

### 6. 设置 Cookies

```typescript
export function middleware(request: NextRequest) {
  const response = NextResponse.next()

  // 方法 1: 简单设置
  response.cookies.set('theme', 'dark')

  // 方法 2: 完整配置
  response.cookies.set('session', 'abc123', {
    httpOnly: true,      // 防止 JavaScript 访问
    secure: true,        // 仅 HTTPS 传输
    sameSite: 'lax',     // CSRF 保护
    maxAge: 60 * 60 * 24 * 7, // 7 天(秒)
    path: '/',           // Cookie 作用路径
  })

  // 删除 cookie
  response.cookies.delete('old-cookie')

  // 设置多个 cookies
  response.cookies.set('lang', 'zh-CN')
  response.cookies.set('region', 'asia')

  return response
}
```

**Cookie 选项说明:**

| 选项 | 说明 | 推荐值 |
|------|------|--------|
| `httpOnly` | 防止 JS 访问(XSS 防护) | `true` (敏感数据) |
| `secure` | 仅 HTTPS 传输 | `true` (生产环境) |
| `sameSite` | CSRF 防护 | `'lax'` 或 `'strict'` |
| `maxAge` | 有效期(秒) | 根据需求设置 |
| `path` | Cookie 作用路径 | `'/'` (全站) |
| `domain` | Cookie 作用域名 | 通常省略 |

---

## Matcher 配置

`matcher` 决定中间件在哪些路径上执行。

### 1. 基础语法

```typescript
// 匹配单个路径
export const config = {
  matcher: '/dashboard',
}

// 匹配多个路径
export const config = {
  matcher: ['/dashboard', '/profile', '/settings'],
}
```

### 2. 通配符模式

```typescript
export const config = {
  // 匹配 /dashboard 及其所有子路径
  matcher: '/dashboard/:path*',

  // 等价写法
  matcher: [
    '/dashboard',       // /dashboard
    '/dashboard/:path*', // /dashboard/settings, /dashboard/users/123
  ],
}
```

**通配符说明:**
- `*` - 匹配 0 个或多个片段
- `+` - 匹配 1 个或多个片段
- `?` - 匹配 0 个或 1 个片段

### 3. 排除路径(推荐)

排除静态资源和 API 路由,提升性能:

```typescript
export const config = {
  matcher: [
    /*
     * 匹配所有路径,除了:
     * - api (API 路由)
     * - _next/static (静态文件)
     * - _next/image (图片优化文件)
     * - favicon.ico (网站图标)
     * - 任何包含文件扩展名的路径 (如 .png, .jpg, .css, .js)
     */
    '/((?!api|_next/static|_next/image|favicon.ico|.*\\.).*)',
  ],
}
```

### 4. 多个匹配规则

```typescript
export const config = {
  matcher: [
    // 认证路由
    '/dashboard/:path*',
    '/profile/:path*',
    '/admin/:path*',

    // 国际化路由
    '/(zh|en|ja)/:path*',

    // 排除静态资源
    '/((?!_next|api|favicon.ico).*)',
  ],
}
```

### 5. 高级正则匹配

```typescript
export const config = {
  matcher: [
    // 匹配以数字结尾的路径
    '/posts/(\\d+)',

    // 匹配特定语言前缀
    '/(zh-CN|en-US|ja-JP)/:path*',

    // 匹配用户名格式
    '/users/([a-zA-Z0-9_-]+)',
  ],
}
```

### 6. 条件匹配(在代码中)

有时 matcher 不够灵活,可以在中间件函数内进一步判断:

```typescript
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // 只处理特定条件
  if (pathname.startsWith('/admin')) {
    // 管理员路由逻辑
    return checkAdminAuth(request)
  }

  if (pathname.startsWith('/api')) {
    // API 限流逻辑
    return checkRateLimit(request)
  }

  // 其他路径直接通过
  return NextResponse.next()
}

// matcher 使用宽泛匹配
export const config = {
  matcher: ['/((?!_next|favicon.ico).*)'],
}
```

---

## 实战示例

### 示例 1: 完整的认证中间件

```typescript
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

/**
 * 认证中间件
 * 保护需要登录的路由
 */
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // 公开路由(无需认证)
  const publicPaths = ['/login', '/register', '/forgot-password']
  if (publicPaths.some(path => pathname.startsWith(path))) {
    return NextResponse.next()
  }

  // 检查会话 cookie
  const sessionToken = request.cookies.get('session')?.value

  if (!sessionToken) {
    // 未登录,重定向到登录页,并记录原始 URL
    const loginUrl = new URL('/login', request.url)
    loginUrl.searchParams.set('callbackUrl', pathname)
    return NextResponse.redirect(loginUrl)
  }

  // 已登录,继续处理
  const response = NextResponse.next()

  // 添加用户信息到响应头(供页面使用)
  response.headers.set('X-User-Session', sessionToken)

  return response
}

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/profile/:path*',
    '/settings/:path*',
  ],
}
```

### 示例 2: 国际化路由

```typescript
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

const locales = ['zh-CN', 'en-US', 'ja-JP']
const defaultLocale = 'zh-CN'

/**
 * 获取首选语言
 */
function getPreferredLocale(request: NextRequest): string {
  // 1. 检查 cookie
  const cookieLocale = request.cookies.get('NEXT_LOCALE')?.value
  if (cookieLocale && locales.includes(cookieLocale)) {
    return cookieLocale
  }

  // 2. 检查 Accept-Language 请求头
  const acceptLanguage = request.headers.get('accept-language')
  if (acceptLanguage) {
    // 简化的语言匹配
    for (const locale of locales) {
      if (acceptLanguage.includes(locale) || acceptLanguage.includes(locale.split('-')[0])) {
        return locale
      }
    }
  }

  // 3. 返回默认语言
  return defaultLocale
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // 检查路径是否已包含语言前缀
  const hasLocale = locales.some(locale => pathname.startsWith(`/${locale}`))

  if (!hasLocale) {
    // 自动添加语言前缀
    const locale = getPreferredLocale(request)
    const url = request.nextUrl.clone()
    url.pathname = `/${locale}${pathname}`

    const response = NextResponse.redirect(url)
    // 保存语言偏好
    response.cookies.set('NEXT_LOCALE', locale, { maxAge: 60 * 60 * 24 * 365 })
    return response
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!api|_next|favicon.ico).*)'],
}
```

### 示例 3: API 限流

```typescript
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// 简单的内存存储(生产环境应使用 Redis)
const requestCounts = new Map<string, { count: number; resetAt: number }>()

const RATE_LIMIT = 10         // 10 次请求
const WINDOW_MS = 60 * 1000   // 1 分钟

/**
 * API 限流中间件
 */
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // 只对 API 路由限流
  if (!pathname.startsWith('/api')) {
    return NextResponse.next()
  }

  // 获取客户端标识(IP 或用户 ID)
  const identifier = request.ip || request.headers.get('x-forwarded-for') || 'anonymous'
  const key = `ratelimit:${identifier}:${pathname}`

  const now = Date.now()
  const record = requestCounts.get(key)

  if (!record || now > record.resetAt) {
    // 新窗口
    requestCounts.set(key, { count: 1, resetAt: now + WINDOW_MS })

    const response = NextResponse.next()
    response.headers.set('X-RateLimit-Limit', RATE_LIMIT.toString())
    response.headers.set('X-RateLimit-Remaining', (RATE_LIMIT - 1).toString())
    return response
  }

  if (record.count >= RATE_LIMIT) {
    // 超出限制
    return NextResponse.json(
      { error: '请求过于频繁,请稍后再试' },
      {
        status: 429,
        headers: {
          'X-RateLimit-Limit': RATE_LIMIT.toString(),
          'X-RateLimit-Remaining': '0',
          'Retry-After': Math.ceil((record.resetAt - now) / 1000).toString(),
        },
      }
    )
  }

  // 增加计数
  record.count++
  const response = NextResponse.next()
  response.headers.set('X-RateLimit-Limit', RATE_LIMIT.toString())
  response.headers.set('X-RateLimit-Remaining', (RATE_LIMIT - record.count).toString())

  return response
}

export const config = {
  matcher: '/api/:path*',
}
```

---

## 调试与测试

### 打印调试信息

```typescript
export function middleware(request: NextRequest) {
  console.log('\n━━━━━━━━━━━━ 中间件调试 ━━━━━━━━━━━━')
  console.log('📍 路径:', request.nextUrl.pathname)
  console.log('🔍 查询:', request.nextUrl.search)
  console.log('🌐 方法:', request.method)
  console.log('🍪 Cookies:', Object.fromEntries(
    request.cookies.getAll().map(c => [c.name, c.value])
  ))
  console.log('📡 Headers:', {
    'user-agent': request.headers.get('user-agent'),
    'accept-language': request.headers.get('accept-language'),
    'referer': request.headers.get('referer'),
  })
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n')

  return NextResponse.next()
}
```

### 性能监控

```typescript
export function middleware(request: NextRequest) {
  const start = Date.now()

  const response = NextResponse.next()

  // 记录执行时间
  const duration = Date.now() - start
  response.headers.set('X-Middleware-Duration', `${duration}ms`)

  if (duration > 100) {
    console.warn(`⚠️ 中间件执行时间过长: ${duration}ms (${request.nextUrl.pathname})`)
  }

  return response
}
```

---

## 最佳实践总结

### ✅ 应该做

1. **使用精确的 matcher**
   ```typescript
   // ✅ 好
   matcher: ['/dashboard/:path*', '/admin/:path*']

   // ❌ 坏
   matcher: '/:path*'
   ```

2. **尽早返回**
   ```typescript
   // ✅ 好 - 不需要处理的路径立即返回
   if (isPublicPath) {
     return NextResponse.next()
   }
   ```

3. **使用 URL.clone()**
   ```typescript
   // ✅ 好 - 避免修改原始对象
   const url = request.nextUrl.clone()
   url.searchParams.set('foo', 'bar')
   ```

4. **设置适当的响应头**
   ```typescript
   // ✅ 好 - 提供有用信息
   response.headers.set('X-RateLimit-Remaining', '5')
   ```

### ❌ 避免做

1. **在 Edge Runtime 中使用 Node.js API**
   ```typescript
   // ❌ 坏
   import fs from 'fs'
   ```

2. **复杂的同步计算**
   ```typescript
   // ❌ 坏
   for (let i = 0; i < 1000000; i++) { /* ... */ }
   ```

3. **大量数据库查询**
   ```typescript
   // ❌ 坏
   const users = await db.user.findMany() // 查询所有用户?!
   ```

---

## 下一步

- [**运行时选择**](./03-运行时选择.md) - Edge vs Node.js 详细对比
- [**认证与授权**](../02-authentication/01-认证基础.md) - 实战认证系统

## 参考资源

- [NextRequest API 文档](https://nextjs.org/docs/app/api-reference/functions/next-request)
- [NextResponse API 文档](https://nextjs.org/docs/app/api-reference/functions/next-response)
- [Web Request API (MDN)](https://developer.mozilla.org/en-US/docs/Web/API/Request)
- [Web Response API (MDN)](https://developer.mozilla.org/en-US/docs/Web/API/Response)
