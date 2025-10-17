import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

/**
 * 🎯 实战1:基础中间件示例
 *
 * 本中间件演示:
 * 1. 请求日志记录
 * 2. 自定义响应头
 * 3. 简单的路由重定向
 * 4. 查询参数处理
 *
 * 学习目标:
 * - 理解中间件的执行流程
 * - 掌握 NextRequest 和 NextResponse API
 * - 学会使用 matcher 配置
 */
export function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl
  const startTime = Date.now()

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // 📋 1. 请求日志记录
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  console.log('\n🔥 中间件执行:')
  console.log('   路径:', pathname)
  console.log('   查询:', search || '(无)')
  console.log('   方法:', request.method)
  console.log('   IP:', request.ip || '(本地开发)')
  console.log('   User-Agent:', request.headers.get('user-agent')?.slice(0, 50) + '...')

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // 🔄 2. 路由重定向示例
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  // 示例 A: /old-page → /new-page
  if (pathname === '/old-page') {
    console.log('   ↪️  重定向: /old-page → /')
    return NextResponse.redirect(new URL('/', request.url))
  }

  // 示例 B: 移除 URL 尾部斜杠(规范化 URL)
  if (pathname.endsWith('/') && pathname !== '/') {
    const newUrl = request.nextUrl.clone()
    newUrl.pathname = pathname.slice(0, -1)
    console.log('   ↪️  规范化: 移除尾部斜杠')
    return NextResponse.redirect(newUrl, 308) // 308 = 永久重定向
  }

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // 🛠️ 3. 查询参数处理
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  // 示例:自动删除跟踪参数(utm_source, utm_medium 等)
  const trackingParams = ['utm_source', 'utm_medium', 'utm_campaign', 'fbclid', 'gclid']
  const hasTrackingParams = trackingParams.some(param =>
    request.nextUrl.searchParams.has(param)
  )

  if (hasTrackingParams) {
    const cleanUrl = request.nextUrl.clone()
    trackingParams.forEach(param => cleanUrl.searchParams.delete(param))
    console.log('   🧹 清理跟踪参数')
    return NextResponse.redirect(cleanUrl, 307) // 307 = 临时重定向
  }

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // 📤 4. 添加自定义响应头
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  const response = NextResponse.next()

  // 请求追踪 ID(用于日志关联)
  const requestId = crypto.randomUUID()
  response.headers.set('X-Request-ID', requestId)

  // 服务器时间
  response.headers.set('X-Server-Time', new Date().toISOString())

  // 中间件版本(方便调试)
  response.headers.set('X-Middleware-Version', '1.0.0')

  // 基础安全头
  response.headers.set('X-Content-Type-Options', 'nosniff')
  response.headers.set('X-Frame-Options', 'DENY')
  response.headers.set('X-XSS-Protection', '1; mode=block')

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // ⏱️ 5. 性能监控
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

  const duration = Date.now() - startTime
  response.headers.set('X-Middleware-Duration', `${duration}ms`)

  if (duration > 50) {
    console.warn('   ⚠️  中间件执行时间较长:', `${duration}ms`)
  }

  console.log('   ✅ 中间件执行完成 (' + duration + 'ms)\n')

  return response
}

/**
 * 🎯 Matcher 配置
 *
 * 控制中间件在哪些路径上执行
 *
 * 当前配置:匹配所有路径,除了:
 * - /api/* (API 路由,后续单独处理)
 * - /_next/static/* (静态文件)
 * - /_next/image/* (图片优化)
 * - /favicon.ico (网站图标)
 * - /*.* (任何包含文件扩展名的路径,如 .png, .jpg, .css, .js)
 */
export const config = {
  matcher: [
    /*
     * 匹配所有路径,除了以下开头的:
     * - api (API 路由)
     * - _next/static (静态文件)
     * - _next/image (图片优化文件)
     * - favicon.ico (网站图标)
     * - 任何包含点号的文件(如 .png, .jpg, .svg, .css, .js)
     */
    '/((?!api|_next/static|_next/image|favicon.ico|.*\\.).*)',
  ],
}

/**
 * 💡 学习提示:
 *
 * 1. 尝试访问 http://localhost:3000/ 并查看控制台日志
 * 2. 尝试访问 http://localhost:3000/old-page (会重定向)
 * 3. 尝试访问 http://localhost:3000/test/ (会移除尾部斜杠)
 * 4. 尝试访问 http://localhost:3000/?utm_source=google (会清理参数)
 * 5. 打开浏览器开发者工具 → Network 标签 → 查看响应头
 *
 * 下一步:
 * - 阅读 docs/01-middleware-core/01-基础概念.md
 * - 阅读 docs/01-middleware-core/02-API完全指南.md
 * - 尝试修改代码,添加自己的逻辑!
 */
