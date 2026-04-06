<template>
  <view class="container">
    <!-- 顶部标题 -->
    <view class="header">
      <text class="title">🍽️ 本周家庭菜谱</text>
      <text class="subtitle">点击各餐次可选择菜品</text>
    </view>

    <!-- 本周日期显示 -->
    <view class="week-nav">
      <text class="week-label">{{ currentWeekText }}</text>
    </view>

    <!-- 周几选择 -->
    <scroll-view scroll-x class="day-tabs">
      <view
        v-for="day in weekDays"
        :key="day.key"
        :class="['day-tab', { active: selectedDay === day.key }]"
        @click="selectDay(day.key)"
      >
        <text class="day-name">{{ day.name }}</text>
        <text class="day-date">{{ getDayDate(day.key) }}</text>
      </view>
    </scroll-view>

    <!-- 餐次列表 -->
    <view class="meals-section">
      <view
        v-for="(config, mealKey) in mealConfig"
        :key="mealKey"
        :class="['meal-card', mealKey]"
        @click="editMeal(mealKey)"
      >
        <view class="meal-header">
          <text class="meal-icon">{{ config.icon }}</text>
          <text class="meal-name">{{ config.name }}</text>
          <text class="meal-count">{{ weekPlan[selectedDay][mealKey].length }}/5</text>
          <text class="meal-time">{{ config.time }}</text>
        </view>
        <view class="meal-content">
          <view v-if="weekPlan[selectedDay][mealKey].length > 0" class="dish-list">
            <view
              v-for="(dish, index) in weekPlan[selectedDay][mealKey]"
              :key="dish.id"
              class="dish-tag"
            >
              <image v-if="dish.image" :src="dish.image" class="dish-thumb" mode="aspectFill" />
              <text v-else class="dish-icon">{{ dish.icon }}</text>
              <text class="dish-name">{{ dish.name }}</text>
            </view>
          </view>
          <text v-else class="dish-empty">点击添加菜品</text>
        </view>
        <text class="edit-hint">✏️ 编辑</text>
      </view>
    </view>

    <!-- 快捷操作 -->
    <view class="quick-actions">
      <button class="action-btn clear" @click="clearDay">清空当天</button>
      <button class="action-btn random" @click="randomFill">随机填充</button>
    </view>

    <!-- 底部说明 -->
    <view class="tips">
      <text class="tips-title">💡 提示</text>
      <text class="tips-text">每餐最多5个菜品，点击卡片可增删菜品</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { weekDays, mealConfig, getWeekPlan, setMeal, initSampleData, type MealType, type WeekPlan, type Dish } from '@/store'
import { onShow } from '@dcloudio/uni-app'

// 当前选中的日期
const selectedDay = ref<keyof WeekPlan>('monday')

// 本周计划数据
const weekPlan = ref<WeekPlan>(getWeekPlan())

// 当前周显示文本
const currentWeekText = computed(() => {
  const now = new Date()
  const monday = new Date(now)
  monday.setDate(now.getDate() - now.getDay() + 1)
  const sunday = new Date(monday)
  sunday.setDate(monday.getDate() + 6)
  return `${monday.getMonth() + 1}月${monday.getDate()}日 - ${sunday.getMonth() + 1}月${sunday.getDate()}日`
})

// 获取某天的日期
function getDayDate(dayKey: keyof WeekPlan): string {
  const dayIndex = weekDays.findIndex(d => d.key === dayKey)
  const now = new Date()
  const monday = new Date(now)
  monday.setDate(now.getDate() - now.getDay() + 1)
  monday.setDate(monday.getDate() + dayIndex)
  return `${monday.getDate()}日`
}

// 选中日期
function selectDay(day: keyof WeekPlan) {
  selectedDay.value = day
}

// 编辑某餐
function editMeal(mealKey: string) {
  uni.navigateTo({
    url: `/pages/edit-meal/index?day=${selectedDay.value}&meal=${mealKey}`
  })
}

// 清空当天
function clearDay() {
  uni.showModal({
    title: '确认清空',
    content: `确定要清空${getDayName(selectedDay.value)}的所有餐次吗？`,
    success: (res) => {
      if (res.confirm) {
        weekPlan.value[selectedDay.value] = {
          breakfast: [],
          lunch: [],
          dinner: []
        }
        setMeal(selectedDay.value, 'breakfast', [])
        setMeal(selectedDay.value, 'lunch', [])
        setMeal(selectedDay.value, 'dinner', [])
        uni.showToast({ title: '已清空', icon: 'success' })
      }
    }
  })
}

// 随机填充
function randomFill() {
  const dishes = getDishes()
  if (dishes.length === 0) {
    uni.showToast({ title: '请先添加菜品', icon: 'none' })
    return
  }

  const breakfasts = dishes.filter(d => d.category === 'breakfast')
  const lunches = dishes.filter(d => d.category === 'lunch')
  const dinners = dishes.filter(d => d.category === 'dinner')

  const randomPick = (arr: Dish[], max: number = 3) => {
    if (arr.length === 0) return []
    const shuffled = [...arr].sort(() => Math.random() - 0.5)
    return shuffled.slice(0, Math.min(max, arr.length))
  }

  weekPlan.value[selectedDay.value] = {
    breakfast: randomPick(breakfasts, 3),
    lunch: randomPick(lunches, 3),
    dinner: randomPick(dinners, 3)
  }

  setMeal(selectedDay.value, 'breakfast', weekPlan.value[selectedDay.value].breakfast)
  setMeal(selectedDay.value, 'lunch', weekPlan.value[selectedDay.value].lunch)
  setMeal(selectedDay.value, 'dinner', weekPlan.value[selectedDay.value].dinner)

  uni.showToast({ title: '已随机填充', icon: 'success' })
}

// 获取星期几名称
function getDayName(day: keyof WeekPlan): string {
  const dayInfo = weekDays.find(d => d.key === day)
  return dayInfo ? dayInfo.name : ''
}

// 页面显示时刷新数据
onShow(() => {
  initSampleData()
  weekPlan.value = getWeekPlan()
})
</script>

<script lang="ts">
import { getDishes } from '@/store'
export default {
  methods: {
    getDishes
  }
}
</script>

<style lang="scss" scoped>
.container {
  min-height: 100vh;
  background: linear-gradient(135deg, #ff9500 0%, #ff6b00 100%);
  padding-bottom: 20rpx;
}

.header {
  padding: 120rpx 40rpx 40rpx;
  text-align: center;
  color: white;

  .title {
    display: block;
    font-size: 48rpx;
    font-weight: bold;
    margin-bottom: 10rpx;
  }

  .subtitle {
    display: block;
    font-size: 26rpx;
    opacity: 0.9;
  }
}

.week-nav {
  text-align: center;
  padding: 20rpx;
  color: white;
  font-size: 28rpx;
}

.day-tabs {
  white-space: nowrap;
  padding: 0 20rpx;
  margin-bottom: 30rpx;
}

.day-tab {
  display: inline-block;
  width: 140rpx;
  margin: 0 10rpx;
  padding: 20rpx 15rpx;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 20rpx;
  text-align: center;
  color: white;
  transition: all 0.3s;

  &.active {
    background: white;
    color: #ff9500;
    transform: scale(1.1);
  }

  .day-name {
    display: block;
    font-size: 30rpx;
    font-weight: bold;
  }

  .day-date {
    display: block;
    font-size: 22rpx;
    margin-top: 5rpx;
    opacity: 0.8;
  }
}

.meals-section {
  padding: 0 30rpx;
}

.meal-card {
  background: white;
  border-radius: 30rpx;
  padding: 35rpx;
  margin-bottom: 25rpx;
  position: relative;
  box-shadow: 0 10rpx 30rpx rgba(0, 0, 0, 0.1);

  &.breakfast {
    border-left: 8rpx solid #ffd700;
  }

  &.lunch {
    border-left: 8rpx solid #ff9500;
  }

  &.dinner {
    border-left: 8rpx solid #6b5b95;
  }

  .meal-header {
    display: flex;
    align-items: center;
    margin-bottom: 20rpx;
  }

  .meal-icon {
    font-size: 50rpx;
    margin-right: 15rpx;
  }

  .meal-name {
    font-size: 36rpx;
    font-weight: bold;
    color: #333;
  }

  .meal-count {
    font-size: 24rpx;
    color: #ff9500;
    margin-left: 15rpx;
  }

  .meal-time {
    font-size: 24rpx;
    color: #999;
    margin-left: auto;
  }

  .meal-content {
    background: #f8f8f8;
    border-radius: 15rpx;
    padding: 25rpx;
    min-height: 60rpx;
  }

  .dish-list {
    display: flex;
    flex-wrap: wrap;
    gap: 15rpx;
  }

  .dish-tag {
    display: flex;
    align-items: center;
    background: white;
    padding: 10rpx 20rpx;
    border-radius: 30rpx;
    border: 1rpx solid #eee;

    .dish-thumb {
      width: 40rpx;
      height: 40rpx;
      border-radius: 50%;
      margin-right: 10rpx;
    }

    .dish-icon {
      font-size: 32rpx;
      margin-right: 10rpx;
    }

    .dish-name {
      font-size: 26rpx;
      color: #333;
    }
  }

  .dish-empty {
    font-size: 28rpx;
    color: #ccc;
    font-style: italic;
  }

  .edit-hint {
    position: absolute;
    right: 35rpx;
    bottom: 35rpx;
    font-size: 24rpx;
    color: #ff9500;
  }
}

.quick-actions {
  display: flex;
  padding: 30rpx;
  gap: 30rpx;

  .action-btn {
    flex: 1;
    height: 90rpx;
    line-height: 90rpx;
    border-radius: 45rpx;
    font-size: 30rpx;
    border: none;

    &.clear {
      background: white;
      color: #666;
    }

    &.random {
      background: #ffd700;
      color: #333;
    }
  }
}

.tips {
  margin: 30rpx;
  padding: 25rpx;
  background: rgba(255, 255, 255, 0.15);
  border-radius: 20rpx;
  color: white;

  .tips-title {
    display: block;
    font-size: 28rpx;
    font-weight: bold;
    margin-bottom: 10rpx;
  }

  .tips-text {
    display: block;
    font-size: 24rpx;
    opacity: 0.9;
  }
}
</style>
