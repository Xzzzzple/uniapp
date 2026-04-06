<template>
  <view class="container">
    <!-- 顶部导航 -->
    <view class="nav-bar">
      <text class="back-btn" @click="goBack">← 返回</text>
      <text class="nav-title">添加菜品</text>
      <text class="placeholder"></text>
    </view>

    <!-- 上传图片 -->
    <view class="form-section">
      <text class="section-title">📷 菜品图片</text>
      <view class="upload-area" @click="chooseImage">
        <image v-if="dishImage" :src="dishImage" class="preview-image" mode="aspectFill" />
        <view v-else class="upload-placeholder">
          <text class="upload-icon">📷</text>
          <text class="upload-text">点击上传图片</text>
        </view>
        <view v-if="dishImage" class="delete-image" @click.stop="deleteImage">✕</view>
      </view>
    </view>

    <!-- 菜品名称 -->
    <view class="form-section">
      <text class="section-title">📝 菜品名称</text>
      <input
        v-model="dishName"
        class="dish-input"
        placeholder="请输入菜品名称"
        maxlength="20"
      />
    </view>

    <!-- 菜品分类 -->
    <view class="form-section">
      <text class="section-title">🏷️ 菜品分类</text>
      <view class="category-list">
        <view
          v-for="(config, key) in mealConfig"
          :key="key"
          :class="['category-item', { active: category === key }]"
          @click="selectCategory(key)"
        >
          <text class="category-icon">{{ config.icon }}</text>
          <text class="category-name">{{ config.name }}</text>
        </view>
      </view>
    </view>

    <!-- 选择图标（无图片时备用） -->
    <view v-if="!dishImage" class="form-section">
      <text class="section-title">🎨 菜品图标</text>
      <view class="icon-grid">
        <text
          v-for="icon in iconList"
          :key="icon"
          :class="['icon-item', { active: selectedIcon === icon }]"
          @click="selectedIcon = icon"
        >{{ icon }}</text>
      </view>
    </view>

    <!-- 已有菜品列表 -->
    <view class="form-section">
      <text class="section-title">📋 已有的菜品</text>
      <view class="dish-list">
        <view
          v-for="dish in dishes"
          :key="dish.id"
          class="dish-item"
        >
          <image v-if="dish.image" :src="dish.image" class="dish-thumb" mode="aspectFill" />
          <text v-else class="dish-icon">{{ dish.icon }}</text>
          <text class="dish-name">{{ dish.name }}</text>
          <text class="dish-category">{{ mealConfig[dish.category].name }}</text>
          <text class="dish-delete" @click="removeDish(dish.id)">🗑️</text>
        </view>
        <view v-if="dishes.length === 0" class="empty-tip">
          暂无菜品，请添加
        </view>
      </view>
    </view>

    <!-- 底部保存按钮 -->
    <view class="bottom-bar">
      <button class="save-btn" @click="saveDish">保存菜品</button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { mealConfig, getDishes, addDish, deleteDish, initSampleData, type Dish } from '@/store'
import { onShow } from '@dcloudio/uni-app'

// 菜品名称
const dishName = ref('')

// 菜品分类
const category = ref<'breakfast' | 'lunch' | 'dinner'>('lunch')

// 选中的图标
const selectedIcon = ref('🍱')

// 上传的图片路径
const dishImage = ref('')

// 已有菜品列表
const dishes = ref<Dish[]>(getDishes())

// 图标列表
const iconList = [
  '🍱', '🍲', '🍛', '🍜', '🍝', '🍟', '🍔', '🌮', '🥗', '🍣',
  '🥘', '🍳', '🥞', '🧇', '🥐', '🥖', '🥯', '🍞', '🥚', '🧀',
  '🥓', '🥩', '🍗', '🍖', '🦴', '🌭', '🍔', '🍕', '🥪', '🥙',
  '🫔', '🥗', '🥘', '🫕', '🍲', '🥣', '🥫', '🍱', '🍘', '🍙',
  '🍚', '🍛', '🍜', '🍝', '🍠', '🍢', '🍣', '🍤', '🍥', '🥮',
  '🍡', '🥟', '🥠', '🥡', '🦀', '🦞', '🦐', '🦑', '🌮', '🌯',
  '🫔', '🥙', '🥗', '🥘', '🫕', '🍲', '🥣', '🍝', '🍜', '🍛'
]

// 选择分类
function selectCategory(key: string) {
  category.value = key as 'breakfast' | 'lunch' | 'dinner'
}

// 选择图片
function chooseImage() {
  uni.chooseImage({
    count: 1,
    sizeType: ['compressed'],
    sourceType: ['album', 'camera'],
    success: (res) => {
      dishImage.value = res.tempFilePaths[0]
    },
    fail: () => {
      uni.showToast({ title: '请重试', icon: 'none' })
    }
  })
}

// 删除图片
function deleteImage() {
  dishImage.value = ''
}

// 保存菜品
function saveDish() {
  if (!dishName.value.trim()) {
    uni.showToast({ title: '请输入菜品名称', icon: 'none' })
    return
  }

  addDish({
    name: dishName.value.trim(),
    category: category.value,
    icon: selectedIcon.value,
    image: dishImage.value
  } as Omit<Dish, 'id'>)

  dishName.value = ''
  dishImage.value = ''
  selectedIcon.value = '🍱'
  dishes.value = getDishes()

  uni.showToast({ title: '添加成功', icon: 'success' })
}

// 删除菜品
function removeDish(id: string) {
  uni.showModal({
    title: '确认删除',
    content: '确定要删除这个菜品吗？',
    success: (res) => {
      if (res.confirm) {
        deleteDish(id)
        dishes.value = getDishes()
        uni.showToast({ title: '已删除', icon: 'success' })
      }
    }
  })
}

// 返回
function goBack() {
  uni.navigateBack()
}

// 页面显示时刷新
onShow(() => {
  initSampleData()
  dishes.value = getDishes()
})
</script>

<style lang="scss" scoped>
.container {
  min-height: 100vh;
  background: #f5f5f5;
  padding-bottom: 180rpx;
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

.form-section {
  margin: 30rpx;
  background: white;
  border-radius: 20rpx;
  padding: 30rpx;

  .section-title {
    display: block;
    font-size: 32rpx;
    font-weight: bold;
    color: #333;
    margin-bottom: 25rpx;
  }
}

.upload-area {
  position: relative;
  width: 100%;
  height: 350rpx;
  background: #f8f8f8;
  border-radius: 20rpx;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;

  .preview-image {
    width: 100%;
    height: 100%;
  }

  .upload-placeholder {
    display: flex;
    flex-direction: column;
    align-items: center;

    .upload-icon {
      font-size: 80rpx;
      margin-bottom: 15rpx;
    }

    .upload-text {
      font-size: 28rpx;
      color: #999;
    }
  }

  .delete-image {
    position: absolute;
    top: 20rpx;
    right: 20rpx;
    width: 60rpx;
    height: 60rpx;
    background: rgba(0, 0, 0, 0.5);
    color: white;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 32rpx;
  }
}

.dish-input {
  height: 90rpx;
  background: #f8f8f8;
  border-radius: 15rpx;
  padding: 0 30rpx;
  font-size: 32rpx;
}

.category-list {
  display: flex;
  gap: 20rpx;
}

.category-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 30rpx 20rpx;
  background: #f8f8f8;
  border-radius: 15rpx;
  transition: all 0.3s;

  &.active {
    background: linear-gradient(135deg, #ff9500 0%, #ff6b00 100%);
    color: white;
  }

  .category-icon {
    font-size: 60rpx;
    margin-bottom: 10rpx;
  }

  .category-name {
    font-size: 28rpx;
  }
}

.icon-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 15rpx;
}

.icon-item {
  width: 90rpx;
  height: 90rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f8f8f8;
  border-radius: 15rpx;
  font-size: 50rpx;
  transition: all 0.3s;

  &.active {
    background: #ff9500;
    transform: scale(1.2);
  }
}

.dish-list {
  max-height: 500rpx;
  overflow-y: auto;
}

.dish-item {
  display: flex;
  align-items: center;
  padding: 25rpx 0;
  border-bottom: 1rpx solid #f0f0f0;

  &:last-child {
    border-bottom: none;
  }

  .dish-thumb {
    width: 80rpx;
    height: 80rpx;
    border-radius: 10rpx;
    margin-right: 20rpx;
  }

  .dish-icon {
    font-size: 50rpx;
    margin-right: 20rpx;
  }

  .dish-name {
    flex: 1;
    font-size: 30rpx;
    color: #333;
  }

  .dish-category {
    font-size: 24rpx;
    color: #999;
    margin: 0 20rpx;
  }

  .dish-delete {
    font-size: 36rpx;
    opacity: 0.6;
  }
}

.empty-tip {
  text-align: center;
  padding: 60rpx;
  color: #ccc;
  font-size: 28rpx;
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
