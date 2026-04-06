<template>
  <view class="container">
    <!-- 顶部导航 -->
    <view class="nav-bar">
      <text class="back-btn" @click="goBack">← 返回</text>
      <text class="nav-title">{{ mealConfig[mealType]?.icon }} {{ mealConfig[mealType]?.name }}</text>
      <text class="placeholder"></text>
    </view>

    <!-- 日期信息 -->
    <view class="date-info">
      <text class="date-text">{{ getDayName(day) }} · {{ mealConfig[mealType]?.time }}</text>
    </view>

    <!-- 已选菜品 -->
    <view v-if="selectedDishes.length > 0" class="selected-section">
      <view class="selected-header">
        <text class="selected-title">已选菜品 ({{ selectedDishes.length }}/5)</text>
      </view>
      <scroll-view scroll-x class="selected-scroll">
        <view class="selected-list">
          <view
            v-for="(dish, index) in selectedDishes"
            :key="dish.id"
            class="selected-item"
          >
            <image v-if="dish.image" :src="dish.image" class="selected-img" mode="aspectFill" />
            <text v-else class="selected-icon">{{ dish.icon }}</text>
            <text class="selected-name">{{ dish.name }}</text>
            <text class="remove-btn" @click="removeDish(index)">✕</text>
          </view>
        </view>
      </scroll-view>
    </view>

    <!-- 搜索框 -->
    <view class="search-section">
      <input
        v-model="searchKey"
        class="search-input"
        placeholder="搜索菜品..."
      />
    </view>

    <!-- 分类筛选 -->
    <scroll-view scroll-x class="filter-tabs">
      <view
        :class="['filter-tab', { active: filterCategory === 'all' }]"
        @click="filterCategory = 'all'"
      >
        全部
      </view>
      <view
        v-for="(config, key) in mealConfig"
        :key="key"
        :class="['filter-tab', { active: filterCategory === key }]"
        @click="filterCategory = key"
      >
        {{ config.icon }} {{ config.name }}
      </view>
    </scroll-view>

    <!-- 菜品列表 -->
    <view class="dish-grid">
      <view
        v-for="dish in filteredDishes"
        :key="dish.id"
        :class="['dish-card', { selected: isSelected(dish) }]"
        @click="toggleDish(dish)"
      >
        <image v-if="dish.image" :src="dish.image" class="dish-image" mode="aspectFill" />
        <text v-else class="dish-icon">{{ dish.icon }}</text>
        <text class="dish-name">{{ dish.name }}</text>
        <text v-if="isSelected(dish)" class="selected-check">✓</text>
      </view>

      <view v-if="filteredDishes.length === 0" class="empty-tip">
        <text>没有找到菜品</text>
        <text class="link" @click="goToAddDish">去添加</text>
      </view>
    </view>

    <!-- 底部保存按钮 -->
    <view class="bottom-bar">
      <button class="save-btn" @click="confirmSelect">保存并返回</button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { mealConfig, weekDays, getDishes, getWeekPlan, setMeal, type Dish, type MealType, type WeekPlan } from '@/store'

// 页面参数
const day = ref<keyof WeekPlan>('monday')
const mealType = ref<MealType>('lunch')

// 搜索关键词
const searchKey = ref('')

// 筛选分类
const filterCategory = ref('all')

// 已选中的菜品列表
const selectedDishes = ref<Dish[]>([])

// 所有菜品
const allDishes = ref<Dish[]>([])

// 筛选后的菜品
const filteredDishes = computed(() => {
  let dishes = allDishes.value

  // 按分类筛选
  if (filterCategory.value !== 'all') {
    dishes = dishes.filter(d => d.category === filterCategory.value)
  }

  // 按搜索筛选
  if (searchKey.value) {
    const key = searchKey.value.toLowerCase()
    dishes = dishes.filter(d => d.name.toLowerCase().includes(key))
  }

  return dishes
})

// 页面加载
onLoad((options) => {
  if (options?.day) {
    day.value = options.day as keyof WeekPlan
  }
  if (options?.meal) {
    mealType.value = options.meal as MealType
  }

  allDishes.value = getDishes()
  
  // 加载当前已选菜品
  const plan = getWeekPlan()
  selectedDishes.value = [...plan[day.value][mealType.value]]
})

// 获取星期几名称
function getDayName(dayKey: string): string {
  const dayInfo = weekDays.find(d => d.key === dayKey)
  return dayInfo ? dayInfo.name : ''
}

// 判断是否已选中
function isSelected(dish: Dish): boolean {
  return selectedDishes.value.some(d => d.id === dish.id)
}

// 切换选中状态
function toggleDish(dish: Dish) {
  const index = selectedDishes.value.findIndex(d => d.id === dish.id)
  
  if (index > -1) {
    // 已选中，取消
    selectedDishes.value.splice(index, 1)
  } else {
    // 未选中，添加（最多5个）
    if (selectedDishes.value.length >= 5) {
      uni.showToast({ title: '最多选择5个菜品', icon: 'none' })
      return
    }
    selectedDishes.value.push(dish)
  }
}

// 移除菜品
function removeDish(index: number) {
  selectedDishes.value.splice(index, 1)
}

// 确认选择
function confirmSelect() {
  setMeal(day.value, mealType.value, selectedDishes.value)
  uni.showToast({ title: '已保存', icon: 'success' })
  setTimeout(() => {
    goBack()
  }, 1000)
}

// 返回
function goBack() {
  uni.navigateBack()
}

// 跳转添加
function goToAddDish() {
  uni.navigateTo({
    url: '/pages/add-dish/index'
  })
}
</script>

<style lang="scss" scoped>
.container {
  min-height: 100vh;
  background: #f5f5f5;
}

.nav-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 100rpx 40rpx 30rpx;
  background: linear-gradient(135deg, #ff9500 0%, #ff6b00 100%);
  color: white;

  .back-btn {
    font-size: 30rpx;
  }

  .nav-title {
    font-size: 36rpx;
    font-weight: bold;
  }

  .placeholder {
    width: 100rpx;
  }
}

.date-info {
  text-align: center;
  padding: 30rpx;
  background: white;

  .date-text {
    font-size: 32rpx;
    color: #333;
    font-weight: bold;
  }
}

.selected-section {
  background: white;
  padding: 20rpx 30rpx;
  margin-bottom: 20rpx;

  .selected-header {
    margin-bottom: 15rpx;
  }

  .selected-title {
    font-size: 28rpx;
    color: #ff9500;
    font-weight: bold;
  }

  .selected-scroll {
    white-space: nowrap;
  }

  .selected-list {
    display: inline-flex;
    gap: 20rpx;
  }

  .selected-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    background: #fff3e0;
    padding: 15rpx 20rpx;
    border-radius: 15rpx;
    position: relative;
    min-width: 120rpx;

    .selected-img {
      width: 80rpx;
      height: 80rpx;
      border-radius: 10rpx;
      margin-bottom: 8rpx;
    }

    .selected-icon {
      font-size: 50rpx;
      margin-bottom: 8rpx;
    }

    .selected-name {
      font-size: 24rpx;
      color: #333;
      max-width: 100rpx;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .remove-btn {
      position: absolute;
      top: -10rpx;
      right: -10rpx;
      width: 40rpx;
      height: 40rpx;
      background: #ff4d4f;
      color: white;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 24rpx;
    }
  }
}

.search-section {
  padding: 20rpx 30rpx;
  background: white;
}

.search-input {
  height: 80rpx;
  background: #f5f5f5;
  border-radius: 40rpx;
  padding: 0 40rpx;
  font-size: 28rpx;
}

.filter-tabs {
  white-space: nowrap;
  padding: 20rpx 30rpx;
  background: white;
  margin-bottom: 20rpx;
}

.filter-tab {
  display: inline-block;
  padding: 15rpx 30rpx;
  margin-right: 20rpx;
  background: #f0f0f0;
  border-radius: 30rpx;
  font-size: 26rpx;
  color: #666;

  &.active {
    background: #ff9500;
    color: white;
  }
}

.dish-grid {
  padding: 0 30rpx 180rpx;
  display: flex;
  flex-wrap: wrap;
  gap: 25rpx;
}

.dish-card {
  width: calc(50% - 15rpx);
  background: white;
  border-radius: 20rpx;
  padding: 40rpx 30rpx;
  text-align: center;
  position: relative;
  transition: all 0.3s;

  &.selected {
    background: #fff3e0;
    border: 3rpx solid #ff9500;
  }

  .dish-image {
    width: 120rpx;
    height: 120rpx;
    border-radius: 15rpx;
    margin-bottom: 15rpx;
  }

  .dish-icon {
    display: block;
    font-size: 80rpx;
    margin-bottom: 15rpx;
  }

  .dish-name {
    display: block;
    font-size: 30rpx;
    color: #333;
  }

  .selected-check {
    position: absolute;
    top: 15rpx;
    right: 15rpx;
    width: 45rpx;
    height: 45rpx;
    background: #ff9500;
    color: white;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 28rpx;
  }
}

.empty-tip {
  width: 100%;
  text-align: center;
  padding: 100rpx 0;
  color: #999;
  font-size: 28rpx;

  .link {
    display: block;
    color: #ff9500;
    margin-top: 20rpx;
  }
}

.bottom-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 30rpx;
  background: white;
  box-shadow: 0 -5rpx 20rpx rgba(0, 0, 0, 0.1);

  .save-btn {
    width: 100%;
    height: 95rpx;
    line-height: 95rpx;
    background: linear-gradient(135deg, #ff9500 0%, #ff6b00 100%);
    color: white;
    font-size: 34rpx;
    font-weight: bold;
    border-radius: 48rpx;
    border: none;
  }
}
</style>
