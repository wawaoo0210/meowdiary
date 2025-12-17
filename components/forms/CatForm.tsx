'use client'
import { useState, useEffect } from 'react'
import { createClient } from '@/utils/supabase'
import { Loader2, Camera, Trash2, Mars, Venus } from 'lucide-react'

interface CatFormProps {
    user: any
    catToEdit?: any // 如果有值就是编辑模式
    onSuccess: () => void // 成功后的回调（关闭弹窗、刷新列表）
    onDelete?: () => void // 删除的回调
}

export default function CatForm({ user, catToEdit, onSuccess, onDelete }: CatFormProps) {
    const [name, setName] = useState('')
    const [birthday, setBirthday] = useState('')
    const [gender, setGender] = useState('boy')
    const [avatarFile, setAvatarFile] = useState<File | null>(null)
    const [avatarPreview, setAvatarPreview] = useState<string | null>(null)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const supabase = createClient()

    // 初始化数据
    useEffect(() => {
        if (catToEdit) {
            setName(catToEdit.name)
            setBirthday(catToEdit.birthday)
            setGender(catToEdit.gender || 'boy')
            setAvatarPreview(catToEdit.avatar_url)
        }
    }, [catToEdit])

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0]
            setAvatarFile(file)
            setAvatarPreview(URL.createObjectURL(file))
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setIsSubmitting(true)
        try {
            let avatarUrl = catToEdit?.avatar_url || null

            if (avatarFile && user) {
                const fileName = `${user.id}/${Date.now()}.${avatarFile.name.split('.').pop()}`
                const { error: upErr } = await supabase.storage.from('avatars').upload(fileName, avatarFile, { upsert: true })
                if (upErr) throw upErr
                const { data } = supabase.storage.from('avatars').getPublicUrl(fileName)
                avatarUrl = data.publicUrl
            }

            const catData = {
                name,
                birthday,
                gender,
                user_id: user?.id,
                avatar_url: avatarUrl
            }

            if (catToEdit) {
                await supabase.from('cats').update(catData).eq('id', catToEdit.id)
            } else {
                await supabase.from('cats').insert(catData)
            }

            onSuccess()
        } catch (e: any) { alert(e.message) }
        finally { setIsSubmitting(false) }
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <div className="flex flex-col items-center">
                <label className="relative group cursor-pointer block">
                    <div className="w-24 h-24 rounded-full bg-gray-50 border-2 border-dashed border-gray-300 flex items-center justify-center overflow-hidden hover:border-cat-pink transition">
                        {avatarPreview ? <img src={avatarPreview} className="w-full h-full object-cover" /> : <Camera className="text-gray-400" size={28} />}
                    </div>
                    <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
                </label>
                <span className="text-xs text-gray-400 mt-2">点击更换头像</span>
            </div>

            <div className="space-y-4">
                <div>
                    <label className="text-xs font-bold text-gray-400 uppercase ml-1">名字</label>
                    <input type="text" required value={name} onChange={e => setName(e.target.value)} className="w-full px-4 py-3 rounded-2xl bg-gray-50 border-transparent focus:bg-white focus:ring-2 focus:ring-cat-pink transition outline-none" placeholder="例如：汤圆" />
                </div>

                <div>
                    <label className="text-xs font-bold text-gray-400 uppercase ml-1">性别</label>
                    <div className="flex gap-4 mt-1">
                        <button type="button" onClick={() => setGender('boy')} className={`flex-1 py-2 rounded-xl border-2 flex items-center justify-center gap-2 transition ${gender === 'boy' ? 'border-blue-400 bg-blue-50 text-blue-600' : 'border-gray-100 text-gray-400'}`}><Mars size={18} /> 男生</button>
                        <button type="button" onClick={() => setGender('girl')} className={`flex-1 py-2 rounded-xl border-2 flex items-center justify-center gap-2 transition ${gender === 'girl' ? 'border-pink-400 bg-pink-50 text-pink-600' : 'border-gray-100 text-gray-400'}`}><Venus size={18} /> 女生</button>
                    </div>
                </div>

                <div>
                    <label className="text-xs font-bold text-gray-400 uppercase ml-1">生日</label>
                    <input type="date" required value={birthday} onChange={e => setBirthday(e.target.value)} className="w-full px-4 py-3 rounded-2xl bg-gray-50 border-transparent focus:bg-white focus:ring-2 focus:ring-cat-pink transition outline-none" />
                </div>
            </div>

            <div className="pt-4 flex gap-3">
                {catToEdit && onDelete && (
                    <button type="button" onClick={onDelete} disabled={isSubmitting} className="px-4 py-3.5 rounded-xl bg-red-100 text-red-500 hover:bg-red-200 transition"><Trash2 size={20} /></button>
                )}
                <button type="submit" disabled={isSubmitting} className="flex-1 bg-cat-dark-blue text-white py-3.5 rounded-xl font-bold hover:opacity-90 transition shadow-lg shadow-blue-900/10 flex justify-center gap-2">
                    {isSubmitting ? <Loader2 className="animate-spin" /> : '保存'}
                </button>
            </div>
        </form>
    )
}