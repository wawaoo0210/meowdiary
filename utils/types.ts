// 1. 猫咪定义
export interface Cat {
    id: string
    name: string
    birthday: string // 数据库读出来是字符串格式的日期
    avatar_url: string | null
    user_id: string
}

// 2. 体重记录
export interface WeightRecord {
    id: number
    cat_id: string
    weight: number
    date: string
}

// 3. 饮食记录
export interface FoodRecord {
    id: number
    cat_id: string
    category: string // '猫粮' | '冻干' | '罐头' | '其他'
    custom_name?: string | null
    amount: number
    unit: string
    date: string
}

// 4. 粑粑记录
export interface PoopRecord {
    id: number
    cat_id: string
    note: string // '正常' | '软便' ...
    date: string
}

// 5. 日记
export interface DiaryEntry {
    id: number
    cat_id: string
    content: string
    images: string[] | null // 图片 URL 数组
    date: string
}