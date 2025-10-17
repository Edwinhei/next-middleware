import Link from "next/link";

export default function Home() {
  return (
    <div className="font-sans min-h-screen p-8 pb-20 sm:p-20 bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <main className="max-w-4xl mx-auto">
        {/* 标题 */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400">
            Next.js 中间件学习项目
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300">
            深入学习 Next.js 15.5 中间件 + 认证 + 国际化
          </p>
        </div>

        {/* 学习目标 */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 mb-8">
          <h2 className="text-2xl font-bold mb-4 text-gray-800 dark:text-white">
            📚 学习目标
          </h2>
          <ul className="space-y-3 text-gray-700 dark:text-gray-300">
            <li className="flex items-start">
              <span className="mr-3 text-2xl">🎯</span>
              <span>掌握 Next.js 中间件的核心概念和 API</span>
            </li>
            <li className="flex items-start">
              <span className="mr-3 text-2xl">🔐</span>
              <span>学会使用 NextAuth.js v5 实现认证系统</span>
            </li>
            <li className="flex items-start">
              <span className="mr-3 text-2xl">🌍</span>
              <span>掌握 next-intl 国际化最佳实践</span>
            </li>
            <li className="flex items-start">
              <span className="mr-3 text-2xl">🛡️</span>
              <span>了解 API 限流和安全防护</span>
            </li>
          </ul>
        </div>

        {/* 实战项目 */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          {/* 项目1 */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 hover:shadow-2xl transition-shadow">
            <div className="flex items-center mb-4">
              <span className="text-3xl mr-3">✅</span>
              <h3 className="text-xl font-bold text-gray-800 dark:text-white">
                实战1: 基础中间件
              </h3>
            </div>
            <p className="text-gray-600 dark:text-gray-300 mb-4">
              日志记录、响应头、路由重定向
            </p>
            <div className="text-sm text-blue-600 dark:text-blue-400 font-semibold">
              当前激活 ✨
            </div>
          </div>

          {/* 项目2 */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 opacity-50">
            <div className="flex items-center mb-4">
              <span className="text-3xl mr-3">🔐</span>
              <h3 className="text-xl font-bold text-gray-800 dark:text-white">
                实战2: 认证系统
              </h3>
            </div>
            <p className="text-gray-600 dark:text-gray-300 mb-4">
              NextAuth.js v5 + RBAC
            </p>
            <div className="text-sm text-gray-500 dark:text-gray-400">
              即将推出...
            </div>
          </div>

          {/* 项目3 */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 opacity-50">
            <div className="flex items-center mb-4">
              <span className="text-3xl mr-3">🌍</span>
              <h3 className="text-xl font-bold text-gray-800 dark:text-white">
                实战3: 国际化
              </h3>
            </div>
            <p className="text-gray-600 dark:text-gray-300 mb-4">
              next-intl 多语言支持
            </p>
            <div className="text-sm text-gray-500 dark:text-gray-400">
              即将推出...
            </div>
          </div>

          {/* 项目4 */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 opacity-50">
            <div className="flex items-center mb-4">
              <span className="text-3xl mr-3">🛡️</span>
              <h3 className="text-xl font-bold text-gray-800 dark:text-white">
                实战4: 安全防护
              </h3>
            </div>
            <p className="text-gray-600 dark:text-gray-300 mb-4">
              API 限流、Bot 检测、安全头
            </p>
            <div className="text-sm text-gray-500 dark:text-gray-400">
              即将推出...
            </div>
          </div>
        </div>

        {/* 测试链接 */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8">
          <h2 className="text-2xl font-bold mb-6 text-gray-800 dark:text-white">
            🧪 测试中间件功能
          </h2>
          <p className="text-gray-600 dark:text-gray-300 mb-6">
            点击以下链接测试中间件,并在浏览器控制台查看日志输出:
          </p>
          <div className="space-y-4">
            {/* 测试1 */}
            <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
              <h3 className="font-semibold text-gray-800 dark:text-white mb-2">
                1️⃣ 测试路由重定向
              </h3>
              <Link
                href="/old-page"
                className="inline-block px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                访问 /old-page (会重定向到首页)
              </Link>
            </div>

            {/* 测试2 */}
            <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
              <h3 className="font-semibold text-gray-800 dark:text-white mb-2">
                2️⃣ 测试尾部斜杠移除
              </h3>
              <Link
                href="/test/"
                className="inline-block px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                访问 /test/ (会移除尾部斜杠)
              </Link>
            </div>

            {/* 测试3 */}
            <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
              <h3 className="font-semibold text-gray-800 dark:text-white mb-2">
                3️⃣ 测试清理跟踪参数
              </h3>
              <Link
                href="/?utm_source=google&utm_medium=cpc&utm_campaign=test"
                className="inline-block px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
              >
                访问带跟踪参数的链接 (会自动清理)
              </Link>
            </div>

            {/* 测试4 */}
            <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
              <h3 className="font-semibold text-gray-800 dark:text-white mb-2">
                4️⃣ 查看响应头
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                打开浏览器开发者工具 → Network 标签 → 选择任意请求 → Headers
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-500">
                查找自定义响应头: X-Request-ID, X-Server-Time, X-Middleware-Duration
              </p>
            </div>
          </div>
        </div>

        {/* 文档链接 */}
        <div className="mt-8 text-center">
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">
            📖 学习文档
          </h3>
          <div className="flex flex-wrap gap-4 justify-center">
            <a
              href="https://github.com/anthropics/claude-code"
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all shadow-md hover:shadow-lg"
            >
              查看项目文档
            </a>
            <a
              href="https://nextjs.org/docs/app/building-your-application/routing/middleware"
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-3 border-2 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            >
              Next.js 官方文档
            </a>
          </div>
        </div>
      </main>
    </div>
  );
}
