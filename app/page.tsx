'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/utils/supabase'
import { Plus, Cat as CatIcon, LogOut, Settings, Mars, Venus } from 'lucide-react'
import { useRouter } from 'next/navigation'
import Modal from '@/components/ui/Modal'
import CatForm from '@/components/forms/CatForm'
import CatDashboard from '@/components/dashboard/CatDashboard'

export default function Home() {
  const [user, setUser] = useState<any>(null)
  const [cats, setCats] = useState<any[]>([])
  const [activeTab, setActiveTab] = useState('home')

  // 弹窗状态管理
  const [isCatModalOpen, setIsCatModalOpen] = useState(false)
  const [editingCat, setEditingCat] = useState<any>(null)

  const supabase = createClient()
  const router = useRouter()

  useEffect(() => {
    const init = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) router.push('/login')
      else {
        setUser(user)
        fetchCats()
      }
    }
    init()
  }, [])

  const fetchCats = async () => {
    const { data } = await supabase.from('cats').select('*').order('created_at', { ascending: false })
    if (data) setCats(data)
  }

  // 打开添加/编辑弹窗
  const openCatModal = (catToEdit: any = null) => {
    setEditingCat(catToEdit)
    setIsCatModalOpen(true)
  }

  // 关闭并刷新
  const handleCatSuccess = () => {
    setIsCatModalOpen(false)
    fetchCats()
  }

  // 处理删除
  const handleCatDelete = async () => {
    if (!editingCat || !confirm(`确定要送走 ${editingCat.name} 吗？`)) return
    const { error } = await supabase.from('cats').delete().eq('id', editingCat.id)
    if (!error) {
      setIsCatModalOpen(false)
      if (activeTab === editingCat.id) setActiveTab('home')
      fetchCats()
    }
  }

  const getAgeString = (birthday: string) => {
    const birth = new Date(birthday); const now = new Date();
    if (birth > now) return '0天'
    let years = now.getFullYear() - birth.getFullYear()
    let months = now.getMonth() - birth.getMonth()
    let days = now.getDate() - birth.getDate()
    if (days < 0) { months--; days += new Date(now.getFullYear(), now.getMonth(), 0).getDate() }
    if (months < 0) { years--; months += 12 }
    if (years < 1) return months === 0 ? `${days}天` : `${months}个月 ${days}天`
    return months === 0 ? `${years}岁` : `${years}岁 ${months}个月`
  }

  if (!user) return <div className="min-h-screen bg-cat-pink bg-opacity-30" />

  return (
    <div className="min-h-screen bg-cat-pink bg-opacity-30 flex flex-col h-screen overflow-hidden">

      {/* 顶部标签栏 */}
      <div className="bg-white/80 backdrop-blur-md pt-3 px-4 flex items-end gap-2 border-b border-white/50 shadow-sm z-10 flex-shrink-0 overflow-x-auto no-scrollbar">
        <button onClick={() => setActiveTab('home')} className={`flex items-center gap-2 px-4 py-2 rounded-t-xl transition-all duration-200 text-sm font-bold border-t border-l border-r flex-shrink-0 ${activeTab === 'home' ? 'bg-cat-pink/40 text-cat-dark-blue border-white/50 translate-y-[1px] shadow-sm' : 'bg-transparent text-gray-500 hover:bg-white/50 border-transparent'}`}>
          <CatIcon size={16} /><span>全部猫咪</span>
        </button>
        {cats.map(cat => (
          <button key={cat.id} onClick={() => setActiveTab(cat.id)} className={`group flex items-center gap-2 px-4 py-2 rounded-t-xl transition-all duration-200 text-sm font-bold border-t border-l border-r min-w-[100px] max-w-[160px] flex-shrink-0 ${activeTab === cat.id ? 'bg-cat-pink/40 text-cat-dark-blue border-white/50 translate-y-[1px] shadow-sm' : 'bg-transparent text-gray-500 hover:bg-white/50 border-transparent'}`}>
            <div className="w-4 h-4 rounded-full bg-gray-200 overflow-hidden flex-shrink-0">
              {cat.avatar_url && <img src={cat.avatar_url} className="w-full h-full object-cover" />}
            </div>
            <span className="truncate">{cat.name}</span>
          </button>
        ))}
      </div>

      {/* 主内容区域 */}
      <div className="flex-1 overflow-y-auto p-6 scroll-smooth bg-cat-pink/10">
        <div className="max-w-4xl mx-auto pb-20">

          {activeTab === 'home' && (
            <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
              <div className="flex justify-between items-center mb-8">
                <h1 className="text-2xl font-bold text-cat-dark-blue">我的猫咪</h1>
                <div className="flex gap-2">
                  <button onClick={async () => { await supabase.auth.signOut(); router.push('/login') }} className="p-2 bg-white text-gray-400 rounded-full hover:text-red-500 shadow-sm"><LogOut size={20} /></button>
                  <button onClick={() => openCatModal()} className="flex items-center gap-2 bg-white px-4 py-2 rounded-full text-cat-dark-blue shadow-sm hover:shadow-md transition active:scale-95"><Plus size={20} /><span>添加</span></button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {cats.map((cat) => (
                  <div key={cat.id} className="bg-white rounded-3xl p-6 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 relative group border border-transparent hover:border-cat-pink/50">
                    <div className="absolute inset-0 z-0 cursor-pointer" onClick={() => setActiveTab(cat.id)}></div>
                    <div className="flex flex-col items-center pointer-events-none">
                      <div className="w-24 h-24 rounded-full bg-cat-blue mb-4 overflow-hidden border-4 border-cat-blue relative flex items-center justify-center text-cat-dark-blue shadow-inner">
                        {cat.avatar_url ? <img src={cat.avatar_url} alt={cat.name} className="w-full h-full object-cover" /> : <CatIcon size={40} />}
                      </div>
                      <div className={`absolute bottom-0 right-0 translate-x-1 translate-y-1 w-9 h-9 rounded-full flex items-center justify-center border-[3px] border-white shadow-md ${cat.gender === 'girl' ? 'bg-pink-100 text-pink-500' : 'bg-blue-100 text-blue-500'}`}>
                        {cat.gender === 'girl' ? <Venus size={18} /> : <Mars size={18} />}
                      </div>
                      <h2 className="text-xl font-bold text-gray-800 mb-1">{cat.name}</h2>
                      <p className="text-sm text-gray-500 bg-gray-50 px-3 py-1 rounded-full">{getAgeString(cat.birthday)}</p>
                    </div>
                    <button onClick={(e) => { e.stopPropagation(); openCatModal(cat); }} className="absolute top-4 right-4 p-2 text-gray-300 hover:text-cat-dark-blue hover:bg-gray-50 rounded-full transition z-10 opacity-0 group-hover:opacity-100">
                      <Settings size={18} />
                    </button>
                  </div>
                ))}

                <div onClick={() => openCatModal()} className="bg-white/50 rounded-3xl p-6 border-2 border-dashed border-cat-pink/30 hover:border-cat-pink hover:bg-white transition cursor-pointer flex flex-col items-center justify-center text-cat-pink gap-2 min-h-[200px]">
                  <Plus size={40} />
                  <span>添加新成员</span>
                </div>
              </div>
            </div>
          )}

          {activeTab !== 'home' && (
            <CatDashboard catId={activeTab} onEdit={openCatModal} />
          )}
        </div>
      </div>

      {/* 使用通用的 Modal 组件来显示猫咪表单 */}
      <Modal isOpen={isCatModalOpen} onClose={() => setIsCatModalOpen(false)} title={editingCat ? '编辑资料' : '添加新成员'}>
        <CatForm user={user} catToEdit={editingCat} onSuccess={handleCatSuccess} onDelete={handleCatDelete} />
      </Modal>
    </div>
  )
}