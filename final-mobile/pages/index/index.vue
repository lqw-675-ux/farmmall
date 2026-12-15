<template>
  <view class="page">
    <view class="banner">
      <image class="banner-bg" src="/static/images/banner.webp" mode="aspectFill"></image>
      <view class="banner-mask"></view>
      <view class="banner-content">
        <view class="banner-title">乡村振兴 · 助农商城</view>
        <view class="banner-sub">把好东西，从山里带到你面前</view>
      </view>
    </view>

    <view class="card">
      <view class="section-title">商品分类</view>
      <scroll-view scroll-x class="cats">
        <view
          v-for="item in categories"
          :key="item.id"
          class="cat"
          @click="goCategory(item.id)"
        >{{ item.name }}</view>
      </scroll-view>
    </view>

    <view class="section-title recommend">为你推荐</view>
    <view class="grid">
      <view
        class="product card"
        v-for="item in products"
        :key="item.id"
        @click="goDetail(item.id)"
      >
        <image class="cover" :src="item.cover || '/static/placeholder.png'" mode="aspectFill"></image>
        <view class="name">{{ item.name }}</view>
        <view class="muted">{{ item.subtitle }}</view>
        <view class="price">¥ {{ money(item.price) }}</view>
      </view>
    </view>
    <view v-if="!products.length" class="card muted">暂无商品，请先在后台添加</view>
  </view>
</template>

<script>
import { api, money } from '@/utils/request.js'

export default {
  data() {
    return {
      categories: [],
      products: [],
      money
    }
  },
  onLoad() {
    this.load()
  },
  onPullDownRefresh() {
    this.load().then(() => uni.stopPullDownRefresh())
  },
  methods: {
    async load() {
      try {
        const [cats, res] = await Promise.all([
          api.getCategories(),
          api.getProducts({ page: 1, size: 20 })
        ])
        this.categories = cats
        this.products = res.list
      } catch (e) {
        console.log(e)
      }
    },
    goCategory(id) {
      uni.setStorageSync('currentCategoryId', id)
      uni.switchTab({ url: '/pages/category/category' })
    },
    goDetail(id) {
      uni.navigateTo({ url: '/pages/detail/detail?id=' + id })
    }
  }
}
</script>

<style scoped>
.banner {
  position: relative;
  height: 300rpx;
  border-radius: 24rpx;
  overflow: hidden;
  color: #fff;
  margin-bottom: 24rpx;
}
.banner-bg { position: absolute; left: 0; top: 0; width: 100%; height: 100%; }
.banner-mask {
  position: absolute; left: 0; top: 0; width: 100%; height: 100%;
  background: linear-gradient(90deg, rgba(22, 52, 50, 0.62), rgba(22, 52, 50, 0.08));
}
.banner-content { position: relative; padding: 64rpx 32rpx; }
.banner-title { font-size: 44rpx; font-weight: 700; }
.banner-sub { font-size: 24rpx; margin-top: 16rpx; opacity: 0.9; }
.section-title { font-size: 30rpx; font-weight: 700; margin-bottom: 16rpx; }
.recommend { margin: 8rpx 0 20rpx; }
.cats { white-space: nowrap; }
.cat {
  display: inline-block;
  padding: 14rpx 28rpx;
  margin-right: 16rpx;
  background: #eef5f3;
  color: #3a7d7c;
  border-radius: 999rpx;
  font-size: 26rpx;
}
.grid { display: flex; flex-wrap: wrap; }
.product { width: calc(50% - 12rpx); margin-right: 24rpx; }
.product:nth-child(2n) { margin-right: 0; }
.cover { width: 100%; height: 220rpx; border-radius: 16rpx; background: #eef5f3; }
.name { margin-top: 12rpx; font-size: 28rpx; font-weight: 600; }
.price { margin-top: 8rpx; }
</style>
