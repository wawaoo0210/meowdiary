'use client'
import { useEffect, useState, useRef, useLayoutEffect } from 'react'
import { createClient } from '@/utils/supabase'
import { Cat as CatIcon, Utensils, Baby, Scale, BookHeart, Settings, Mars, Venus, ChevronRight, ArrowLeft, Pencil, X, Maximize2, Minimize2 } from 'lucide-react'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import { format } from 'date-fns'
import Modal from '@/components/ui/Modal'
import WeightForm from '@/components/forms/WeightForm'
import FoodForm from '@/components/forms/FoodForm'
import PoopForm from '@/components/forms/PoopForm'
import DiaryForm from '@/components/forms/DiaryForm'

type ViewMode = 'overview' | 'food_list' | 'poop_list' | 'weight_list' | 'diary_list'

const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
        return (
            <div className="bg-white/90 backdrop-blur-sm px-3 py-2 rounded-xl shadow-[0_4px_20px_-4px_rgba(214,90,90,0.15)] border border-pink-100/50 text-xs z-50">
                <p className="text-gray-400 mb-1 font-medium">{format(new Date(label), 'yyyy-MM-dd HH:mm')}</p>
                <div className="flex items-baseline gap-1">
                    <span className="w-2 h-2 rounded-full bg-cat-red inline-block mr-1"></span>
                    <span className="text-cat-red font-bold text-base">{payload[0].value}</span>
                    <span className="text-cat-red/60 scale-90">kg</span>
                </div>
            </div>
        )
    }
    return null
}

export default function CatDashboard({ catId, onEdit }: { catId: string; onEdit: (cat: any) => void }) {
    const [cat, setCat] = useState<any>(null)
    const [user, setUser] = useState<any>(null)

    const [weights, setWeights] = useState<any[]>([])
    const [foods, setFoods] = useState<any[]>([])
    const [poops, setPoops] = useState<any[]>([])
    const [diaries, setDiaries] = useState<any[]>([])

    const [viewMode, setViewMode] = useState<ViewMode>('overview')
    const [activeModal, setActiveModal] = useState<'none' | 'weight' | 'food' | 'poop' | 'diary'>('none')
    const [editingRecord, setEditingRecord] = useState<any>(null)
    const [viewingDiary, setViewingDiary] = useState<any>(null)

    // --- 新增：图表控制状态 ---
    const [isZoomedOut, setIsZoomedOut] = useState(false) // false=滚动模式(默认), true=全览模式
    const scrollContainerRef = useRef<HTMLDivElement>(null)

    const supabase = createClient()

    useEffect(() => {
        supabase.auth.getUser().then(({ data }) => setUser(data.user))
    }, [])

    const fetchData = async () => {
        const { data: catData } = await supabase.from('cats').select('*').eq('id', catId).single()
        setCat(catData)

        const { data: wData } = await supabase.from('weights').select('*').eq('cat_id', catId).order('date', { ascending: true })
        if (wData) setWeights(wData)

        // ... 其他数据加载保持不变
        const queryMap = {
            food: supabase.from('foods').select('*').eq('cat_id', catId).order('date', { ascending: false }),
            poop: supabase.from('poops').select('*').eq('cat_id', catId).order('date', { ascending: false }),
            diary: supabase.from('diaries').select('*').eq('cat_id', catId).order('date', { ascending: false })
        }

        if (viewMode === 'overview') {
            Object.values(queryMap).forEach(q => q.limit(3))
        }

        if (viewMode === 'overview' || viewMode === 'food_list') {
            const { data } = await queryMap.food
            if (data) setFoods(data)
        }
        if (viewMode === 'overview' || viewMode === 'poop_list') {
            const { data } = await queryMap.poop
            if (data) setPoops(data)
        }
        if (viewMode === 'overview' || viewMode === 'diary_list') {
            const { data } = await queryMap.diary
            if (data) setDiaries(data)
        }
    }

    useEffect(() => {
        fetchData()
    }, [catId, viewMode])

    // --- 新增：自动滚动到最右侧 ---
    useLayoutEffect(() => {
        if (!isZoomedOut && scrollContainerRef.current) {
            scrollContainerRef.current.scrollLeft = scrollContainerRef.current.scrollWidth
        }
    }, [weights, isZoomedOut])

    // --- 处理图表数据 ---
    const chartData = weights.map(w => ({ ...w, time: new Date(w.date).getTime() }))
    // 计算动态宽度：点数 * 60px，至少要是容器宽度的100%
    // 如果是 ZoomedOut 全览模式，则固定 100%
    const chartWidth = isZoomedOut ? '100%' : Math.max(chartData.length * 80, 500)

    const getPoopColor = (note: string) => {
        if (note.includes('正常')) return 'text-blue-500 bg-blue-50'
        if (note.includes('软便') || note.includes('拉稀')) return 'text-red-500 bg-red-50'
        return 'text-amber-600 bg-amber-50'
    }

    const openEdit = (type: 'weight' | 'food' | 'poop' | 'diary', record: any) => {
        setEditingRecord(record)
        setActiveModal(type)
    }

    const openAdd = (type: 'weight' | 'food' | 'poop' | 'diary') => {
        setEditingRecord(null)
        setActiveModal(type)
    }

    if (!cat) return <div className="p-10 text-center text-gray-400">正在召唤猫咪数据...</div>

    // --- Header 组件保持不变 ---
    const Header = () => (
        <div className="flex items-center justify-between bg-white p-6 rounded-3xl shadow-sm border border-gray-100 relative overflow-hidden flex-shrink-0">
            <div className="flex items-center gap-6 z-10">
                {viewMode !== 'overview' && (
                    <button onClick={() => setViewMode('overview')} className="mr-2 p-2 rounded-full hover:bg-gray-100 transition">
                        <ArrowLeft size={24} className="text-gray-500" />
                    </button>
                )}
                <div className="w-20 h-20 rounded-full bg-cat-pink overflow-hidden border-2 border-cat-pink flex-shrink-0 relative">
                    {cat.avatar_url ? <img src={cat.avatar_url} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center"><CatIcon /></div>}
                </div>
                <div>
                    <div className="flex items-center gap-2">
                        <h2 className="text-2xl font-bold text-gray-800">{cat.name}</h2>
                        <div className={`p-1 rounded-full ${cat.gender === 'girl' ? 'bg-pink-50' : 'bg-blue-50'}`}>
                            {cat.gender === 'girl' ? <Venus size={16} className="text-pink-400" /> : <Mars size={16} className="text-blue-400" />}
                        </div>
                    </div>
                    <p className="text-gray-500 text-sm mt-1">生日：{cat.birthday}</p>
                </div>
            </div>
            {viewMode === 'overview' && (
                <button onClick={() => onEdit(cat)} className="p-2 bg-gray-50 text-gray-400 rounded-full hover:bg-cat-pink hover:text-cat-red transition z-10"><Settings size={20} /></button>
            )}
            <div className="absolute top-0 right-0 w-32 h-32 bg-cat-pink/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
        </div>
    )

    return (
        <div className="space-y-6 animate-in fade-in duration-300 pb-20">
            <Header />

            {/* --- 列表视图保持不变，省略以节省空间，直接用逻辑控制 --- */}
            {viewMode === 'food_list' && (
                <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 animate-in slide-in-from-right-4 duration-300">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="font-bold text-xl text-orange-500 flex gap-2"><Utensils /> 所有干饭记录</h3>
                        <button onClick={() => openAdd('food')} className="bg-orange-500 text-white px-4 py-2 rounded-full font-bold shadow-lg shadow-orange-500/20 text-sm">+ 记录</button>
                    </div>
                    <div className="space-y-2">
                        {foods.map(f => (
                            <div key={f.id} onClick={() => openEdit('food', f)} className="flex justify-between p-4 rounded-2xl hover:bg-orange-50 cursor-pointer transition border border-gray-50 hover:border-orange-100">
                                <span className="text-gray-600">{format(new Date(f.date), 'MM-dd HH:mm')} <span className="font-bold ml-2 text-gray-800">{f.category}</span></span>
                                <span className="font-bold text-orange-500">{f.amount}{f.unit}</span>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {viewMode === 'poop_list' && (
                <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 animate-in slide-in-from-right-4 duration-300">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="font-bold text-xl text-amber-700 flex gap-2"><Baby /> 所有粑粑记录</h3>
                        <button onClick={() => openAdd('poop')} className="bg-amber-600 text-white px-4 py-2 rounded-full font-bold shadow-lg shadow-amber-600/20 text-sm">+ 记录</button>
                    </div>
                    <div className="space-y-2">
                        {poops.map(p => (
                            <div key={p.id} onClick={() => openEdit('poop', p)} className="flex justify-between items-center p-4 rounded-2xl hover:bg-amber-50 cursor-pointer transition border border-gray-50 hover:border-amber-100">
                                <span className="text-gray-500">{format(new Date(p.date), 'yyyy-MM-dd HH:mm')}</span>
                                <span className={`px-3 py-1 rounded-lg text-sm font-bold ${getPoopColor(p.note)}`}>{p.note}</span>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {viewMode === 'diary_list' && (
                <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 animate-in slide-in-from-right-4 duration-300">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="font-bold text-xl text-cat-dark-blue flex gap-2"><BookHeart /> 所有日记</h3>
                        <button onClick={() => openAdd('diary')} className="bg-cat-dark-blue text-white px-4 py-2 rounded-full font-bold shadow-lg shadow-blue-900/10 text-sm">+ 写日记</button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {diaries.map(d => (
                            <div key={d.id} onClick={() => setViewingDiary(d)} className="bg-gray-50 p-4 rounded-2xl cursor-pointer hover:bg-blue-50 transition border border-gray-100 group">
                                <div className="flex justify-between items-center mb-2">
                                    <span className="text-xs text-gray-400 font-bold bg-white px-2 py-1 rounded-md">{format(new Date(d.date), 'yyyy-MM-dd HH:mm')}</span>
                                </div>
                                <p className="text-gray-800 mb-3 line-clamp-3">{d.content}</p>
                                {d.images && d.images.length > 0 && (
                                    <div className="grid grid-cols-3 gap-1">
                                        {d.images.slice(0, 3).map((img: string, i: number) => (
                                            <img key={i} src={img} className="w-full aspect-square object-cover rounded-lg" />
                                        ))}
                                        {d.images.length > 3 && <div className="bg-gray-200 rounded-lg flex items-center justify-center text-xs text-gray-500">+{d.images.length - 3}</div>}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* 概览模式 */}
            {viewMode === 'overview' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-6">

                        {/* 饮食 */}
                        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
                            <div className="flex justify-between items-center mb-4 text-orange-500">
                                <h3 className="font-bold flex items-center gap-2"><Utensils size={18} /> 今日干饭</h3>
                                <div className="flex gap-2">
                                    <button onClick={() => setViewMode('food_list')} className="text-xs text-gray-400 hover:text-orange-500 flex items-center">更多<ChevronRight size={14} /></button>
                                    <button onClick={() => openAdd('food')} className="text-xs bg-orange-50 px-2 py-1 rounded-full hover:bg-orange-100 transition">+ 记录</button>
                                </div>
                            </div>
                            <div className="space-y-3">
                                {foods.length === 0 ? <p className="text-center text-gray-300 text-sm py-4">暂无记录</p> : foods.map(f => (
                                    <div key={f.id} onClick={() => openEdit('food', f)} className="flex justify-between text-sm group cursor-pointer hover:bg-gray-50 p-1 -mx-1 rounded-lg transition">
                                        <span className="text-gray-500 group-hover:text-gray-700 transition">{format(new Date(f.date), 'HH:mm')} <span className="font-bold ml-2 text-gray-700">{f.category}</span></span>
                                        <span className="font-bold text-orange-500">{f.amount}{f.unit}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* 粑粑 */}
                        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
                            <div className="flex justify-between items-center mb-4 text-amber-700">
                                <h3 className="font-bold flex items-center gap-2"><Baby size={18} /> 粑粑记录</h3>
                                <div className="flex gap-2">
                                    <button onClick={() => setViewMode('poop_list')} className="text-xs text-gray-400 hover:text-amber-600 flex items-center">更多<ChevronRight size={14} /></button>
                                    <button onClick={() => openAdd('poop')} className="text-xs bg-amber-50 px-2 py-1 rounded-full hover:bg-amber-100 transition">+ 记录</button>
                                </div>
                            </div>
                            <div className="space-y-3">
                                {poops.length === 0 ? <p className="text-center text-gray-300 text-sm py-4">暂无记录</p> : poops.map(p => (
                                    <div key={p.id} onClick={() => openEdit('poop', p)} className="flex justify-between items-center text-sm cursor-pointer hover:bg-gray-50 p-1 -mx-1 rounded-lg transition">
                                        <span className="text-gray-500">{format(new Date(p.date), 'MM-dd HH:mm')}</span>
                                        <span className={`px-2 py-0.5 rounded-md text-xs font-bold ${getPoopColor(p.note)}`}>{p.note}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="space-y-6">

                        {/* --- 体重曲线 (修复版) --- */}
                        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
                            <div className="flex justify-between items-center mb-4 text-cat-red">
                                <h3 className="font-bold flex items-center gap-2"><Scale size={18} /> 体重曲线</h3>
                                <div className="flex gap-2">
                                    {/* 修复 1：去掉 > 5 的限制，只要有数据就显示切换按钮 */}
                                    {weights.length > 0 && (
                                        <button
                                            onClick={() => setIsZoomedOut(!isZoomedOut)}
                                            className="text-xs bg-red-50 text-cat-red px-2 py-1 rounded-full hover:bg-red-100 transition flex items-center gap-1"
                                        >
                                            {isZoomedOut ? <Maximize2 size={12} /> : <Minimize2 size={12} />}
                                            {isZoomedOut ? '全览' : '滚动'}
                                        </button>
                                    )}
                                    <button onClick={() => openAdd('weight')} className="text-xs bg-red-50 px-2 py-1 rounded-full hover:bg-red-100 transition">+ 记录</button>
                                </div>
                            </div>

                            <div ref={scrollContainerRef} className="w-full overflow-x-auto no-scrollbar scroll-smooth">
                                <div className="h-[150px]" style={{ width: chartWidth, minWidth: '100%' }}>
                                    {weights.length > 0 ? (
                                        <ResponsiveContainer width="100%" height="100%">
                                            <AreaChart
                                                data={chartData}
                                                // 修复 2：margin left 改回 0 或 10，防止最左边的圆点被切掉
                                                margin={{ top: 10, right: 10, left: 20, bottom: 0 }}
                                            >
                                                <defs>
                                                    <linearGradient id="colorWeight" x1="0" y1="0" x2="0" y2="1">
                                                        <stop offset="5%" stopColor="#D65A5A" stopOpacity={0.2} />
                                                        <stop offset="95%" stopColor="#D65A5A" stopOpacity={0} />
                                                    </linearGradient>
                                                </defs>

                                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />

                                                <XAxis
                                                    dataKey="time"
                                                    type="number"
                                                    domain={['dataMin', 'dataMax']}
                                                    ticks={!isZoomedOut ? chartData.map(d => d.time) : undefined}
                                                    tickFormatter={(timestamp) => format(new Date(timestamp), 'MM/dd')}
                                                    tick={{ fontSize: 10, fill: '#9CA3AF' }}
                                                    axisLine={false}
                                                    tickLine={false}
                                                    tickMargin={8}
                                                    interval={0}
                                                />
                                                <YAxis
                                                    domain={['dataMin - 0.5', 'dataMax + 0.5']}
                                                    hide
                                                />

                                                <Tooltip
                                                    content={<CustomTooltip />}
                                                    cursor={{ stroke: '#FFD6D6', strokeWidth: 1, strokeDasharray: '4 4' }}
                                                />

                                                <Area
                                                    type="monotone"
                                                    dataKey="weight"
                                                    stroke="#D65A5A"
                                                    strokeWidth={3}
                                                    fill="url(#colorWeight)"
                                                    dot={{ r: 6, fill: '#D65A5A', strokeWidth: 0, fillOpacity: 0.8 }}
                                                    activeDot={{ r: 5, stroke: '#fff', strokeWidth: 2, fill: '#D65A5A' }}
                                                />
                                            </AreaChart>
                                        </ResponsiveContainer>
                                    ) : <div className="h-full flex items-center justify-center text-gray-300 text-sm">暂无数据</div>}
                                </div>
                            </div>

                            {/* 最近记录 */}
                            {weights.length > 0 && (
                                <div className="mt-4 flex justify-between items-center text-sm border-t border-gray-50 pt-3">
                                    <span className="text-gray-400">最近: <span className="text-gray-700 font-bold">{weights[weights.length - 1].weight}kg</span></span>
                                    <button onClick={() => openEdit('weight', weights[weights.length - 1])} className="text-cat-red font-bold text-xs bg-red-50 px-2 py-1 rounded-md hover:bg-red-100 transition">编辑</button>
                                </div>
                            )}
                        </div>

                        {/* 日记卡片保持不变 */}
                        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
                            <div className="flex justify-between items-center mb-4 text-cat-dark-blue">
                                <h3 className="font-bold flex items-center gap-2"><BookHeart size={18} /> 喵喵日记</h3>
                                <div className="flex gap-2">
                                    <button onClick={() => setViewMode('diary_list')} className="text-xs text-gray-400 hover:text-blue-500 flex items-center">更多<ChevronRight size={14} /></button>
                                    <button onClick={() => openAdd('diary')} className="text-xs bg-blue-50 px-2 py-1 rounded-full hover:bg-blue-100 transition">+ 写日记</button>
                                </div>
                            </div>
                            <div className="space-y-4">
                                {diaries.length === 0 ? <p className="text-center text-gray-300 text-sm py-4">暂无日记</p> : diaries.map(d => (
                                    <div key={d.id} onClick={() => setViewingDiary(d)} className="flex gap-3 items-start border-b border-gray-50 last:border-0 pb-3 last:pb-0 cursor-pointer hover:bg-gray-50 p-2 -mx-2 rounded-xl transition">
                                        {d.images && d.images.length > 0 ? (
                                            <img src={d.images[0]} className="w-12 h-12 rounded-lg object-cover flex-shrink-0" />
                                        ) : (
                                            <div className="w-12 h-12 rounded-lg bg-blue-50 flex items-center justify-center flex-shrink-0 text-blue-200">
                                                <BookHeart size={20} />
                                            </div>
                                        )}
                                        <div className="flex-1 min-w-0">
                                            <div className="flex justify-between items-baseline mb-1">
                                                <h4 className="text-sm font-bold text-gray-800 truncate pr-2">{d.content || '图片日记'}</h4>
                                                <span className="text-xs text-gray-400 flex-shrink-0">{format(new Date(d.date), 'MM-dd')}</span>
                                            </div>
                                            <p className="text-xs text-gray-400 line-clamp-1">{d.content}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* --- Modals 保持不变 --- */}
            <Modal isOpen={activeModal === 'weight'} onClose={() => setActiveModal('none')} title={editingRecord ? '编辑体重' : '记录体重'}>
                <WeightForm catId={catId} initialData={editingRecord} onSuccess={() => { setActiveModal('none'); fetchData() }} />
            </Modal>

            <Modal isOpen={activeModal === 'food'} onClose={() => setActiveModal('none')} title={editingRecord ? '编辑干饭' : '记录干饭'}>
                <FoodForm catId={catId} initialData={editingRecord} onSuccess={() => { setActiveModal('none'); fetchData() }} />
            </Modal>

            <Modal isOpen={activeModal === 'poop'} onClose={() => setActiveModal('none')} title={editingRecord ? '编辑粑粑' : '记录粑粑'}>
                <PoopForm catId={catId} initialData={editingRecord} onSuccess={() => { setActiveModal('none'); fetchData() }} />
            </Modal>

            <Modal isOpen={activeModal === 'diary'} onClose={() => setActiveModal('none')} title={editingRecord ? '编辑日记' : '写日记'}>
                <DiaryForm catId={catId} user={user} initialData={editingRecord} onSuccess={() => { setActiveModal('none'); fetchData() }} />
            </Modal>

            {viewingDiary && (
                <Modal isOpen={!!viewingDiary} onClose={() => setViewingDiary(null)} title="日记详情">
                    <div className="space-y-6">
                        <div className="flex justify-between items-center text-sm text-gray-400">
                            <span>{format(new Date(viewingDiary.date), 'yyyy年MM月dd日 HH:mm')}</span>
                            <button onClick={() => { setViewingDiary(null); openEdit('diary', viewingDiary) }} className="flex items-center gap-1 text-cat-dark-blue font-bold bg-blue-50 px-3 py-1.5 rounded-full hover:bg-blue-100 transition">
                                <Pencil size={14} /> 编辑
                            </button>
                        </div>
                        <div className="text-gray-800 text-lg leading-relaxed whitespace-pre-wrap">
                            {viewingDiary.content}
                        </div>
                        {viewingDiary.images && viewingDiary.images.length > 0 && (
                            <div className="grid grid-cols-1 gap-4">
                                {viewingDiary.images.map((img: string, i: number) => (
                                    <img key={i} src={img} className="w-full rounded-2xl shadow-sm border border-gray-100" />
                                ))}
                            </div>
                        )}
                    </div>
                </Modal>
            )}
        </div>
    )
}