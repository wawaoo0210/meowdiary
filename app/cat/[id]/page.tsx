'use client'
import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { createClient } from '@/utils/supabase'
import Link from 'next/link'
import { ChevronLeft, Utensils, Baby, Scale, BookHeart, MoreHorizontal } from 'lucide-react'
// 引入图表库
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { format } from 'date-fns'

export default function CatDashboard() {
    const { id } = useParams()
    const supabase = createClient()
    const [cat, setCat] = useState<any>(null)
    const [weights, setWeights] = useState<any[]>([])

    useEffect(() => {
        const fetchData = async () => {
            // 1. 获取猫咪基本信息
            const { data: catData } = await supabase.from('cats').select('*').eq('id', id).single()
            setCat(catData)

            // 2. 获取体重数据 (用于画图)
            const { data: weightData } = await supabase.from('weights').select('*').eq('cat_id', id).order('date', { ascending: true })
            if (weightData) setWeights(weightData)
        }
        fetchData()
    }, [id])

    if (!cat) return <div className="min-h-screen bg-cat-pink bg-opacity-20 flex items-center justify-center">加载中...</div>

    return (
        <div className="min-h-screen bg-gray-50 pb-20">
            {/* 1. 顶部 Header (复刻 HeaderView) */}
            <div className="bg-white sticky top-0 z-10 shadow-sm">
                <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
                    <Link href="/" className="p-2 -ml-2 text-gray-600 hover:bg-gray-100 rounded-full">
                        <ChevronLeft />
                    </Link>
                    <div className="flex flex-col items-center">
                        <h1 className="font-bold text-lg text-cat-dark-blue">{cat.name}</h1>
                    </div>
                    <button className="p-2 -mr-2 text-cat-dark-blue hover:bg-gray-100 rounded-full">
                        <MoreHorizontal />
                    </button>
                </div>
            </div>

            <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">

                {/* 头像与概览 */}
                <div className="flex items-center gap-6 bg-white p-6 rounded-3xl shadow-sm">
                    <div className="w-20 h-20 rounded-full bg-cat-pink overflow-hidden border-2 border-cat-pink flex-shrink-0">
                        {cat.avatar_url && <img src={cat.avatar_url} className="w-full h-full object-cover" />}
                    </div>
                    <div>
                        <h2 className="text-2xl font-bold text-gray-800">{cat.name}</h2>
                        <p className="text-gray-500">生日：{cat.birthday}</p>
                    </div>
                </div>

                {/* 响应式布局：电脑端分两列 */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                    {/* 左侧：日常记录 */}
                    <div className="space-y-6">
                        {/* 饮食卡片 */}
                        <section className="bg-white p-6 rounded-3xl shadow-sm">
                            <div className="flex justify-between items-center mb-4">
                                <div className="flex items-center gap-2 text-orange-500">
                                    <Utensils size={20} />
                                    <h3 className="font-bold">今日干饭</h3>
                                </div>
                                <button className="text-sm bg-orange-50 text-orange-600 px-3 py-1 rounded-full">+ 记录</button>
                            </div>
                            {/* 这里放列表 */}
                            <div className="text-center py-8 text-gray-400 text-sm">暂无记录</div>
                        </section>

                        {/* 粑粑卡片 */}
                        <section className="bg-white p-6 rounded-3xl shadow-sm">
                            <div className="flex justify-between items-center mb-4">
                                <div className="flex items-center gap-2 text-amber-700">
                                    <Baby size={20} />
                                    <h3 className="font-bold">粑粑记录</h3>
                                </div>
                                <button className="text-sm bg-amber-50 text-amber-700 px-3 py-1 rounded-full">+ 记录</button>
                            </div>
                            <div className="text-center py-8 text-gray-400 text-sm">暂无记录</div>
                        </section>
                    </div>

                    {/* 右侧：趋势与日记 */}
                    <div className="space-y-6">
                        {/* 体重图表 (复刻 WeightChartView) */}
                        <section className="bg-white p-6 rounded-3xl shadow-sm">
                            <div className="flex justify-between items-center mb-4">
                                <div className="flex items-center gap-2 text-cat-red">
                                    <Scale size={20} />
                                    <h3 className="font-bold">体重曲线</h3>
                                </div>
                                <button className="text-sm bg-red-50 text-cat-red px-3 py-1 rounded-full">+ 记录</button>
                            </div>

                            <div className="h-[200px] w-full">
                                {weights.length > 0 ? (
                                    <ResponsiveContainer width="100%" height="100%">
                                        <AreaChart data={weights}>
                                            <defs>
                                                <linearGradient id="colorWeight" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="5%" stopColor="#D65A5A" stopOpacity={0.2} />
                                                    <stop offset="95%" stopColor="#D65A5A" stopOpacity={0} />
                                                </linearGradient>
                                            </defs>
                                            <XAxis
                                                dataKey="date"
                                                tickFormatter={(str) => format(new Date(str), 'MM/dd')}
                                                tick={{ fontSize: 10, fill: '#999' }}
                                                axisLine={false}
                                                tickLine={false}
                                            />
                                            <YAxis hide domain={['dataMin - 0.5', 'dataMax + 0.5']} />
                                            <Tooltip />
                                            <Area
                                                type="monotone"
                                                dataKey="weight"
                                                stroke="#D65A5A"
                                                strokeWidth={3}
                                                fillOpacity={1}
                                                fill="url(#colorWeight)"
                                            />
                                        </AreaChart>
                                    </ResponsiveContainer>
                                ) : (
                                    <div className="h-full flex items-center justify-center text-gray-300">还没有体重数据</div>
                                )}
                            </div>
                        </section>

                        {/* 日记 */}
                        <section className="bg-white p-6 rounded-3xl shadow-sm">
                            <div className="flex justify-between items-center mb-4">
                                <div className="flex items-center gap-2 text-cat-dark-blue">
                                    <BookHeart size={20} />
                                    <h3 className="font-bold">喵喵日记</h3>
                                </div>
                                <button className="text-sm bg-blue-50 text-cat-dark-blue px-3 py-1 rounded-full">+ 写日记</button>
                            </div>
                            <div className="text-center py-8 text-gray-400 text-sm">暂无日记</div>
                        </section>
                    </div>
                </div>
            </div>
        </div>
    )
}