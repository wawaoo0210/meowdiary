import { X } from 'lucide-react'

interface ModalProps {
    isOpen: boolean
    onClose: () => void
    title: string
    children: React.ReactNode
}

export default function Modal({ isOpen, onClose, title, children }: ModalProps) {
    if (!isOpen) return null

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-md p-4 animate-in fade-in duration-200">
            <div className="bg-white rounded-[32px] w-full max-w-sm shadow-2xl flex flex-col max-h-[85vh] overflow-hidden">
                {/* 头部 */}
                <div className="flex justify-between items-center px-6 py-5 border-b border-gray-100 bg-white flex-shrink-0">
                    <h3 className="text-lg font-bold text-gray-800">{title}</h3>
                    <button onClick={onClose} className="bg-gray-100 p-1 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-200 transition">
                        <X size={20} />
                    </button>
                </div>

                {/* 内容区域 (可滚动) */}
                <div className="p-6 overflow-y-auto flex-1 bg-white">
                    {children}
                </div>
            </div>
        </div>
    )
}