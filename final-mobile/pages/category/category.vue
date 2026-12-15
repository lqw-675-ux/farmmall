<template>
  <view class="page category-page">
    <scroll-view scroll-y class="left">
      <view
        v-for="item in categories"
        :key="item.id"
        class="left-item"
        :class="{ active: item.id === currentId }"
        @click="select(item.id)"
      >{{ item.name }}</view>
    </scroll-view>
    <scroll-view scroll-y class="right">
      <view
        class="product card"
        v-for="item in products"
        :key="item.id"
        @click="goDetail(item.id)"
      >
        <image class="cover" :src="item.cover || '/static/placeholder.png'" mode="aspectFill"></image>
        <view class="info">
          <view class="name">{{ item.name }}</view>
          <view class="muted">{{ item.subtitle }}</view>
          <view class="price">¥ {{ money(item.price) }}</view>
        </view>
      </view>
      <view v-if="!products.length" class="card muted">该分类暂无商品</view>
    </scroll-view>
  </view>
</template>

<script>
import { api, money } from '@/utils/request.js'

export default {
  data() {
    return {
      categories: [],
      currentId: 0,
      products: [],
      money
    }
  },
  onLoad() {
    this.loadCategories()
  },
  onShow() {
    const saved = uni.getStorageSync('currentCategoryId')
    if (saved && saved !== this.currentId) {
      this.select(saved)
      uni.removeStorageSync('currentCategoryId')
    }
  },
  methods: {
    async loadCategories() {
      try {
        this.categories = await api.getCategories()
        if (this.categories.length) {
          this.select(this.categories[0].id)
        }
      } catch (e) { console.log(e) }
    },
    async select(id) {
      this.currentId = id
      try {
        const res = await api.getProducts({ categoryId: id, page: 1, size: 50 })
        this.products = res.list
      } catch (e) { console.log(e) }
    },
    goDetail(id) {
      uni.navigateTo({ url: '/pages/detail/detail?id=' + id })
    }
  }
}
</script>

<style scoped>
.category-page { display: flex; height: 100vh; padding: 0; }
.left { width: 180rpx; background: #eef5f3; height: 100%; }
.left-item { padding: 30rpx 16rpx; font-size: 26rpx; color: #56726f; text-align: center; }
.left-item.active { background: #fff; color: #3a7d7c; font-weight: 700; }
.right { flex: 1; height: 100%; padding: 20rpx; }
.product { display: flex; align-items: center; }
.cover { width: 140rpx; height: 140rpx; border-radius: 12rpx; background: #eef5f3; }
.info { margin-left: 20rpx; flex: 1; }
.name { font-size: 28rpx; font-weight: 600; }
</style>
