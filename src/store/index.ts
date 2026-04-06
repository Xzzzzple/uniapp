// 菜品类型
export interface Dish {
  id: string
  name: string
  category: 'breakfast' | 'lunch' | 'dinner'
  icon: string
  image?: string  // 用户上传的图片路径
}

// 餐次类型
export type MealType = 'breakfast' | 'lunch' | 'dinner'

// 一周餐次（每餐最多5个菜品）
export interface DayMeals {
  breakfast: Dish[]
  lunch: Dish[]
  dinner: Dish[]
}

// 本周数据
export interface WeekPlan {
  monday: DayMeals
  tuesday: DayMeals
  wednesday: DayMeals
  thursday: DayMeals
  friday: DayMeals
  saturday: DayMeals
  sunday: DayMeals
}

// 默认空餐次
const emptyMeals = (): DayMeals => ({
  breakfast: [],
  lunch: [],
  dinner: []
})

// 默认本周计划
const defaultWeekPlan = (): WeekPlan => ({
  monday: emptyMeals(),
  tuesday: emptyMeals(),
  wednesday: emptyMeals(),
  thursday: emptyMeals(),
  friday: emptyMeals(),
  saturday: emptyMeals(),
  sunday: emptyMeals()
})

// 存储key
const DISHES_KEY = 'family_dishes'
const WEEK_PLAN_KEY = 'week_plan'

// 获取所有菜品
export function getDishes(): Dish[] {
  const data = uni.getStorageSync(DISHES_KEY)
  return data ? JSON.parse(data) : []
}

// 保存菜品列表
export function saveDishes(dishes: Dish[]): void {
  uni.setStorageSync(DISHES_KEY, JSON.stringify(dishes))
}

// 添加菜品
export function addDish(dish: Omit<Dish, 'id'>): Dish {
  const dishes = getDishes()
  const newDish: Dish = {
    ...dish,
    id: Date.now().toString()
  }
  dishes.push(newDish)
  saveDishes(dishes)
  return newDish
}

// 删除菜品
export function deleteDish(id: string): void {
  const dishes = getDishes().filter(d => d.id !== id)
  saveDishes(dishes)
}

// 获取本周计划
export function getWeekPlan(): WeekPlan {
  const data = uni.getStorageSync(WEEK_PLAN_KEY)
  return data ? JSON.parse(data) : defaultWeekPlan()
}

// 保存本周计划
export function saveWeekPlan(plan: WeekPlan): void {
  uni.setStorageSync(WEEK_PLAN_KEY, JSON.stringify(plan))
}

// 设置某天某餐的菜品（支持多个）
export function setMeal(day: keyof WeekPlan, mealType: MealType, dishes: Dish[]): void {
  const plan = getWeekPlan()
  plan[day][mealType] = dishes
  saveWeekPlan(plan)
}

// 获取中文星期
export const weekDays = [
  { key: 'monday', name: '周一' },
  { key: 'tuesday', name: '周二' },
  { key: 'wednesday', name: '周三' },
  { key: 'thursday', name: '周四' },
  { key: 'friday', name: '周五' },
  { key: 'saturday', name: '周六' },
  { key: 'sunday', name: '周日' }
]

// 餐次配置
export const mealConfig = {
  breakfast: { name: '早餐', icon: '🌅', time: '07:00-08:30' },
  lunch: { name: '午餐', icon: '☀️', time: '12:00-13:00' },
  dinner: { name: '晚餐', icon: '🌙', time: '18:00-19:30' }
}

// 初始化示例数据
export function initSampleData(): void {
  const dishes = getDishes()
  if (dishes.length === 0) {
    const sampleDishes: Omit<Dish, 'id'>[] = [
      { name: '小米粥', category: 'breakfast', icon: '🥣' },
      { name: '鸡蛋饼', category: 'breakfast', icon: '🥞' },
      { name: '豆浆油条', category: 'breakfast', icon: '🥛' },
      { name: '番茄炒蛋', category: 'lunch', icon: '🍳' },
      { name: '红烧肉', category: 'lunch', icon: '🥩' },
      { name: '清炒时蔬', category: 'lunch', icon: '🥬' },
      { name: '宫保鸡丁', category: 'dinner', icon: '🍗' },
      { name: '鱼香肉丝', category: 'dinner', icon: '🥢' },
      { name: '紫菜蛋花汤', category: 'dinner', icon: '🍲' }
    ]
    sampleDishes.forEach(d => addDish(d))
  }
}
