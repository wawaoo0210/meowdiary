'use client'
import { useState, useEffect } from 'react'
import { createClient } from '@/utils/supabase'
import { Loader2, Trash2 } from 'lucide-react'

const FOOD_TYPES = ['猫粮', '罐头', '冻干', '零食', '其他']

interface Props {
    catId: string
    initialData?: any
    onSuccess: () => void
}

export default function FoodForm({ catId, initialData, onSuccess }: Props) {
    const [category, setCategory] = useState('猫粮')
    const [amount, setAmount] = useState('')
    const [unit, setUnit] = useState('g')
    const [date, setDate] = useState(() => {
        const now = new Date()
        return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
    })

    const [isSubmitting, setIsSubmitting] = useState(false)
    const supabase = createClient()

    useEffect(() => {
        if (initialData) {
            setCategory(initialData.category)
            setAmount(initialData.amount)
            setUnit(initialData.unit)
            const localDate = new Date(new Date(initialData.date).getTime() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16)
            setDate(localDate)
        }
    }, [initialData])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setIsSubmitting(true)
        const payload = { cat_id: catId, category, amount: parseFloat(amount), unit, date: new Date(date).toISOString() }

        let error
        if (initialData) {
            const { error: err } = await supabase.from('foods').update(payload).eq('id', initialData.id)
            error = err
        } else {
            const { error: err } = await supabase.from('foods').insert(payload)
            error = err
        }

        setIsSubmitting(false)
        if (error) alert(error.message)
        else onSuccess()
    }

    const handleDelete = async () => {
        if (!confirm('确定要删除这条记录吗？')) return
        setIsSubmitting(true)
        const { error } = await supabase.from('foods').delete().eq('id', initialData.id)
        setIsSubmitting(false)
        if (error) alert(error.message)
        else onSuccess()
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <div>
                <label className="text-xs font-bold text-gray-400 uppercase ml-1">吃了什么</label>
                <div className="grid grid-cols-3 gap-2 mt-2">
                    {FOOD_TYPES.map(type => (
                        <button key={type} type="button" onClick={() => setCategory(type)}
                            className={`py-2 px-1 rounded-xl text-sm font-medium border-2 transition ${category === type ? 'border-orange-400 bg-orange-50 text-orange-600' : 'border-gray-100 text-gray-400'}`}>
                            {type}
                        </button>
                    ))}
                </div>
            </div>
            <div className="flex gap-4">
                <div className="flex-1">
                    <label className="text-xs font-bold text-gray-400 uppercase ml-1">食量</label>
                    <input type="number" step="0.1" required value={amount} onChange={e => setAmount(e.target.value)} className="w-full px-4 py-3 rounded-2xl bg-gray-50 border-transparent focus:bg-white focus:ring-2 focus:ring-orange-300 transition outline-none text-xl font-bold text-center" placeholder="0" />
                </div>
                <div className="w-24">
                    <label className="text-xs font-bold text-gray-400 uppercase ml-1">单位</label>
                    <select value={unit} onChange={e => setUnit(e.target.value)} className="w-full px-4 py-3 rounded-2xl bg-gray-50 border-transparent focus:bg-white focus:ring-2 focus:ring-orange-300 transition outline-none appearance-none font-bold text-center">
                        <option value="g">g</option>
                        <option value="罐">罐</option>
                        <option value="ml">ml</option>
                    </select>
                </div>
            </div>
            <div>
                <label className="text-xs font-bold text-gray-400 uppercase ml-1">时间</label>
                <input type="datetime-local" required value={date} onChange={e => setDate(e.target.value)} className="w-full px-4 py-3 rounded-2xl bg-gray-50 border-transparent focus:bg-white focus:ring-2 focus:ring-orange-300 transition outline-none" />
            </div>
            <div className="flex gap-3">
                {initialData && <button type="button" onClick={handleDelete} className="px-4 rounded-xl bg-red-50 text-red-500 hover:bg-red-100 transition"><Trash2 size={20} /></button>}
                <button type="submit" disabled={isSubmitting} className="flex-1 bg-orange-500 text-white py-3.5 rounded-xl font-bold hover:opacity-90 transition shadow-lg shadow-orange-500/20 flex justify-center gap-2">
                    {isSubmitting ? <Loader2 className="animate-spin" /> : (initialData ? '保存修改' : '记录干饭')}
                </button>
            </div>
        </form>
    )
}