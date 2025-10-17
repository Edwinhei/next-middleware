export default function TestPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-emerald-100 dark:from-gray-900 dark:to-gray-800">
      <div className="max-w-2xl mx-auto p-8">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-8 text-center">
          <div className="text-6xl mb-4">✅</div>
          <h1 className="text-3xl font-bold mb-4 text-gray-800 dark:text-white">
            测试页面
          </h1>
          <p className="text-gray-600 dark:text-gray-300 mb-6">
            如果你能看到这个页面,说明中间件正常工作!
          </p>
          <div className="bg-green-100 dark:bg-green-900 border border-green-300 dark:border-green-700 rounded-lg p-4 mb-6">
            <p className="text-sm text-green-800 dark:text-green-200">
              💡 提示:如果你通过 <code className="bg-green-200 dark:bg-green-800 px-2 py-1 rounded">/test/</code> 访问(带尾部斜杠),
              中间件已将 URL 重定向到 <code className="bg-green-200 dark:bg-green-800 px-2 py-1 rounded">/test</code>
            </p>
          </div>
          <a
            href="/"
            className="inline-block px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            返回首页
          </a>
        </div>
      </div>
    </div>
  )
}
