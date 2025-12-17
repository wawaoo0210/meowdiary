'use client'
import { useState, useEffect } from 'react'
import { createClient } from '@/utils/supabase'
import { Loader2, ImagePlus, X, Trash2 } from 'lucide-react'

interface Props {
    catId: string
    user: any
    initialData?: any
    onSuccess: () => void
}

export default function DiaryForm({ catId, user, initialData, onSuccess }: Props) {
    const [content, setContent] = useState('')
    const [date, setDate] = useState(() => {
        const now = new Date()
        return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
    })
    const [selectedFiles, setSelectedFiles] = useState<File[]>([])
    const [previews, setPreviews] = useState<string[]>([]) // 仅用于新上传的
    const [existingImages, setExistingImages] = useState<string[]>([]) // 编辑模式：已存在的图片链接

    const [isSubmitting, setIsSubmitting] = useState(false)
    const supabase = createClient()

    useEffect(() => {
        if (initialData) {
            setContent(initialData.content)
            const localDate = new Date(new Date(initialData.date).getTime() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16)
            setDate(localDate)
            setExistingImages(initialData.images || [])
        }
    }, [initialData])

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            const newFiles = Array.from(e.target.files)
            if (selectedFiles.length + newFiles.length + existingImages.length > 9) {
                alert('最多只能上传9张照片哦')
                return
            }
            setSelectedFiles([...selectedFiles, ...newFiles])
            const newPreviews = newFiles.map(file => URL.createObjectURL(file))
            setPreviews([...previews, ...newPreviews])
        }
    }

    const removeNewImage = (index: number) => {
        const newFiles = [...selectedFiles]; newFiles.splice(index, 1); setSelectedFiles(newFiles)
        const newPreviews = [...previews]; newPreviews.splice(index, 1); setPreviews(newPreviews)
    }

    const removeExistingImage = (index: number) => {
        const newImages = [...existingImages]; newImages.splice(index, 1); setExistingImages(newImages)
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setIsSubmitting(true)
        try {
            // 1. 上传新图片
            const newImageUrls: string[] = []
            for (const file of selectedFiles) {
                const fileExt = file.name.split('.').pop()
                const fileName = `diaries/${user.id}/${Date.now()}_${Math.random().toString(36).slice(2)}.${fileExt}`
                const { error: upErr } = await supabase.storage.from('avatars').upload(fileName, file)
                if (upErr) throw upErr
                const { data } = supabase.storage.from('avatars').getPublicUrl(fileName)
                newImageUrls.push(data.publicUrl)
            }

            // 2. 合并旧图片和新图片
            const finalImages = [...existingImages, ...newImageUrls]

            const payload = {
                cat_id: catId,
                content,
                date: new Date(date).toISOString(),
                images: finalImages
            }

            if (initialData) {
                await supabase.from('diaries').update(payload).eq('id', initialData.id)
            } else {
                await supabase.from('diaries').insert(payload)
            }

            onSuccess()
        } catch (e: any) { alert('失败: ' + e.message) }
        finally { setIsSubmitting(false) }
    }

    const handleDelete = async () => {
        if (!confirm('确定要删除这篇日记吗？')) return
        setIsSubmitting(true)
        const { error } = await supabase.from('diaries').delete().eq('id', initialData.id)
        setIsSubmitting(false)
        if (error) alert(error.message)
        else onSuccess()
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <div>
                <label className="text-xs font-bold text-gray-400 uppercase ml-1">日期</label>
                <input type="datetime-local" required value={date} onChange={e => setDate(e.target.value)} className="w-full px-4 py-3 rounded-2xl bg-gray-50 border-transparent focus:bg-white focus:ring-2 focus:ring-blue-200 transition outline-none" />
            </div>

            <div>
                <label className="text-xs font-bold text-gray-400 uppercase ml-1">日记内容</label>
                <textarea required value={content} onChange={e => setContent(e.target.value)} rows={4} className="w-full px-4 py-3 rounded-2xl bg-gray-50 border-transparent focus:bg-white focus:ring-2 focus:ring-blue-200 transition outline-none resize-none" placeholder="写点什么..." />
            </div>

            <div>
                <label className="text-xs font-bold text-gray-400 uppercase ml-1">配图 ({existingImages.length + selectedFiles.length}/9)</label>
                <div className="grid grid-cols-3 gap-2 mt-2">
                    {/* 旧图 */}
                    {existingImages.map((src, idx) => (
                        <div key={`old-${idx}`} className="aspect-square rounded-xl overflow-hidden relative group">
                            <img src={src} className="w-full h-full object-cover" />
                            <button type="button" onClick={() => removeExistingImage(idx)} className="absolute top-1 right-1 bg-black/50 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition"><X size={12} /></button>
                        </div>
                    ))}
                    {/* 新图 */}
                    {previews.map((src, idx) => (
                        <div key={`new-${idx}`} className="aspect-square rounded-xl overflow-hidden relative group border-2 border-blue-200">
                            <img src={src} className="w-full h-full object-cover" />
                            <button type="button" onClick={() => removeNewImage(idx)} className="absolute top-1 right-1 bg-black/50 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition"><X size={12} /></button>
                        </div>
                    ))}

                    {(existingImages.length + selectedFiles.length) < 9 && (
                        <label className="aspect-square rounded-xl bg-gray-50 border-2 border-dashed border-gray-200 flex flex-col items-center justify-center text-gray-400 hover:border-blue-300 hover:text-blue-400 hover:bg-blue-50 transition cursor-pointer">
                            <ImagePlus size={24} />
                            <span className="text-xs mt-1">添加</span>
                            <input type="file" accept="image/*" multiple onChange={handleFileSelect} className="hidden" />
                        </label>
                    )}
                </div>
            </div>

            <div className="flex gap-3">
                {initialData && <button type="button" onClick={handleDelete} className="px-4 rounded-xl bg-red-50 text-red-500 hover:bg-red-100 transition"><Trash2 size={20} /></button>}
                <button type="submit" disabled={isSubmitting} className="flex-1 bg-cat-dark-blue text-white py-3.5 rounded-xl font-bold hover:opacity-90 transition shadow-lg shadow-blue-900/10 flex justify-center gap-2">
                    {isSubmitting ? <Loader2 className="animate-spin" /> : (initialData ? '保存修改' : '发布日记')}
                </button>
            </div>
        </form>
    )
}