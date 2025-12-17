'use client'
import { useState, useEffect } from 'react'
import { createClient } from '@/utils/supabase'
import { Loader2, Trash2 } from 'lucide-react'

// 新增 props: initialData (编辑用), onDelete (删除用)
interface Props {
    catId: string
    initialData?: any
    onSuccess: () => void
}

export default function WeightForm({ catId, initialData, onSuccess }: Props) {
    const [weight, setWeight] = useState('')
    const [date, setDate] = useState(() => {
        const now = new Date()
        return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
    })
    const [isSubmitting, setIsSubmitting] = useState(false)
    const supabase = createClient()

    // 回显数据
    useEffect(() => {
        if (initialData) {
            setWeight(initialData.weight)
            // 转换 UTC 时间回本地时间格式供 input 显示
            const localDate = new Date(new Date(initialData.date).getTime() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16)
            setDate(localDate)
        }
    }, [initialData])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setIsSubmitting(true)

        const payload = {
            cat_id: catId,
            weight: parseFloat(weight),
            date: new Date(date).toISOString()
        }

        let error
        if (initialData) {
            // 更新
            const { error: err } = await supabase.from('weights').update(payload).eq('id', initialData.id)
            error = err
        } else {
            // 新增
            const { error: err } = await supabase.from('weights').insert(payload)
            error = err
        }

        setIsSubmitting(false)
        if (error) alert(error.message)
        else onSuccess()
    }

    const handleDelete = async () => {
        if (!confirm('确定要删除这条体重记录吗？')) return
        setIsSubmitting(true)
        const { error } = await supabase.from('weights').delete().eq('id', initialData.id)
        setIsSubmitting(false)
        if (error) alert(error.message)
        else onSuccess()
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <div>
                <label className="text-xs font-bold text-gray-400 uppercase ml-1">日期时间</label>
                <input type="datetime-local" required value={date} onChange={e => setDate(e.target.value)} className="w-full px-4 py-3 rounded-2xl bg-gray-50 border-transparent focus:bg-white focus:ring-2 focus:ring-cat-pink transition outline-none" />
            </div>
            <div>
                <label className="text-xs font-bold text-gray-400 uppercase ml-1">体重 (kg)</label>
                <div className="relative">
                    <input type="number" step="0.01" required value={weight} onChange={e => setWeight(e.target.value)} className="w-full px-4 py-3 rounded-2xl bg-gray-50 border-transparent focus:bg-white focus:ring-2 focus:ring-cat-pink transition outline-none text-2xl font-bold text-cat-dark-blue text-center" placeholder="0.00" />
                    <span className="absolute right-6 top-1/2 -translate-y-1/2 text-gray-400 font-bold">KG</span>
                </div>
            </div>
            <div className="flex gap-3">
                {initialData && (
                    <button type="button" onClick={handleDelete} className="px-4 rounded-xl bg-red-50 text-red-500 hover:bg-red-100 transition"><Trash2 size={20} /></button>
                )}
                <button type="submit" disabled={isSubmitting} className="flex-1 bg-cat-dark-blue text-white py-3.5 rounded-xl font-bold hover:opacity-90 transition shadow-lg shadow-blue-900/10 flex justify-center gap-2">
                    {isSubmitting ? <Loader2 className="animate-spin" /> : (initialData ? '保存修改' : '记录体重')}
                </button>
            </div>
        </form>
    )
}