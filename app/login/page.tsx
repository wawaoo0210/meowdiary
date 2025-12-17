'use client'
import { useState } from 'react'
import { createClient } from '@/utils/supabase'
import { useRouter } from 'next/navigation'
import { Cat, ArrowRight } from 'lucide-react' // 引入箭头图标

export default function LoginPage() {
    // 新增状态：控制当前是“登录模式”还是“注册模式”
    const [isLoginMode, setIsLoginMode] = useState(true)

    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [loading, setLoading] = useState(false)
    const [message, setMessage] = useState<{ text: string; type: 'error' | 'success' } | null>(null)

    const router = useRouter()
    const supabase = createClient()

    // 统一的处理函数
    const handleSubmit = async () => {
        setLoading(true)
        setMessage(null)

        if (isLoginMode) {
            // --- 登录模式 ---
            const { error } = await supabase.auth.signInWithPassword({
                email,
                password,
            })
            if (error) {
                setMessage({ text: '登录失败: ' + error.message, type: 'error' })
                setLoading(false)
            } else {
                router.push('/')
                router.refresh()
            }
        } else {
            // --- 注册模式 ---
            const { error } = await supabase.auth.signUp({
                email,
                password,
            })
            if (error) {
                setMessage({ text: '注册失败: ' + error.message, type: 'error' })
                setLoading(false)
            } else {
                setMessage({ text: '注册成功！正在自动登录...', type: 'success' })
                setTimeout(() => {
                    router.push('/')
                    router.refresh()
                }, 1000)
            }
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-cat-pink bg-opacity-30 p-4">
            <div className="bg-white p-8 rounded-3xl shadow-lg w-full max-w-md border border-pink-100 transition-all duration-300">

                {/* Logo 区域 */}
                <div className="flex flex-col items-center mb-8">
                    <div className="w-16 h-16 bg-cat-pink rounded-full flex items-center justify-center mb-4 text-cat-red">
                        <Cat size={32} />
                    </div>
                    {/* 根据模式显示不同的标题 */}
                    <h1 className="text-2xl font-bold text-cat-dark-blue">
                        {isLoginMode ? '欢迎回来' : '创建账号'}
                    </h1>
                    <p className="text-gray-400 text-sm mt-1">
                        {isLoginMode ? '登录你的 MeowDiary' : '记录猫咪的每一个瞬间'}
                    </p>
                </div>

                {/* 表单区域 */}
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">邮箱</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-cat-pink focus:border-transparent transition"
                            placeholder="name@example.com"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">密码</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-cat-pink focus:border-transparent transition"
                            placeholder="••••••••"
                        />
                    </div>

                    {/* 消息提示 */}
                    {message && (
                        <div className={`p-3 rounded-lg text-sm ${message.type === 'error' ? 'bg-red-50 text-red-500' : 'bg-green-50 text-green-600'}`}>
                            {message.text}
                        </div>
                    )}

                    {/* 主按钮 (只有一个) */}
                    <div className="pt-2">
                        <button
                            onClick={handleSubmit}
                            disabled={loading}
                            className="w-full bg-cat-dark-blue text-white py-3 rounded-xl font-medium hover:opacity-90 transition disabled:opacity-50 flex items-center justify-center gap-2"
                        >
                            {loading ? '处理中...' : (isLoginMode ? '登录' : '注册并登录')}
                            {!loading && <ArrowRight size={18} />}
                        </button>
                    </div>

                    {/* 切换模式的文字链接 */}
                    <div className="text-center mt-4">
                        <button
                            onClick={() => {
                                setIsLoginMode(!isLoginMode)
                                setMessage(null) // 切换时清空报错信息
                            }}
                            className="text-sm text-gray-500 hover:text-cat-dark-blue transition"
                        >
                            {isLoginMode ? (
                                <span>还没有账号？ <span className="font-bold underline">去注册</span></span>
                            ) : (
                                <span>已有账号？ <span className="font-bold underline">去登录</span></span>
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    )
}