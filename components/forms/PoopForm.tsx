'use client'
import { useState, useEffect } from 'react'
import { createClient } from '@/utils/supabase'
import { Loader2, Check, Trash2 } from 'lucide-react'

const POOP_TYPES = [
    { label: '正常', color: 'bg-blue-50 text-blue-600 border-blue-200' },
    { label: '软便', color: 'bg-orange-50 text-orange-600 border-orange-200' },
    { label: '拉稀', color: 'bg-red-50 text-red-600 border-red-200' },
    { label: '干硬', color: 'bg-stone-50 text-stone-600 border-stone-200' },
    { label: '量少', color: 'bg-yellow-50 text-yellow-600 border-yellow-200' },
]

interface Props {
    catId: string
    initialData?: any
    onSuccess: () => void
}

export default function PoopForm({ catId, initialData, onSuccess }: Props) {
    const [status, setStatus] = useState('正常')
    const [date, setDate] = useState(() => {
        const now = new Date()
        return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
    })

    const [isSubmitting, setIsSubmitting] = useState(false)
    const supabase = createClient()

    useEffect(() => {
        if (initialData) {
            setStatus(initialData.note)
            const localDate = new Date(new Date(initialData.date).getTime() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16)
            setDate(localDate)
        }
    }, [initialData])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setIsSubmitting(true)
        const payload = { cat_id: catId, note: status, date: new Date(date).toISOString() }

        let error
        if (initialData) {
            const { error: err } = await supabase.from('poops').update(payload).eq('id', initialData.id)
            error = err
        } else {
            const { error: err } = await supabase.from('poops').insert(payload)
            error = err
        }

        setIsSubmitting(false)
        if (error) alert(error.message)
        else onSuccess()
    }

    const handleDelete = async () => {
        if (!confirm('确定要删除这条记录吗？')) return
        setIsSubmitting(true)
        const { error } = await supabase.from('poops').delete().eq('id', initialData.id)
        setIsSubmitting(false)
        if (error) alert(error.message)
        else onSuccess()
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <div>
                <label className="text-xs font-bold text-gray-400 uppercase ml-1">状态</label>
                <div className="grid grid-cols-3 gap-3 mt-2">
                    {POOP_TYPES.map(type => (
                        <button key={type.label} type="button" onClick={() => setStatus(type.label)} className={`py-3 px-2 rounded-xl text-sm font-bold border-2 transition relative ${status === type.label ? type.color + ' ring-2 ring-offset-1 ring-gray-200' : 'border-gray-100 text-gray-400 bg-white'}`}>
                            {status === type.label && <Check size={16} className="absolute top-1 right-1" />}
                            {type.label}
                        </button>
                    ))}
                </div>
            </div>
            <div>
                <label className="text-xs font-bold text-gray-400 uppercase ml-1">时间</label>
                <input type="datetime-local" required value={date} onChange={e => setDate(e.target.value)} className="w-full px-4 py-3 rounded-2xl bg-gray-50 border-transparent focus:bg-white focus:ring-2 focus:ring-amber-200 transition outline-none" />
            </div>
            <div className="flex gap-3">
                {initialData && <button type="button" onClick={handleDelete} className="px-4 rounded-xl bg-red-50 text-red-500 hover:bg-red-100 transition"><Trash2 size={20} /></button>}
                <button type="submit" disabled={isSubmitting} className="flex-1 bg-amber-600 text-white py-3.5 rounded-xl font-bold hover:opacity-90 transition shadow-lg shadow-amber-600/20 flex justify-center gap-2">
                    {isSubmitting ? <Loader2 className="animate-spin" /> : (initialData ? '保存修改' : '记录粑粑')}
                </button>
            </div>
        </form>
    )
}