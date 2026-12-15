<template>
  <view class="page" v-if="product.id">
    <image class="cover" :src="product.cover || '/static/placeholder.png'" mode="aspectFill"></image>
    <view class="card">
      <view class="name">{{ product.name }}</view>
      <view class="muted">{{ product.subtitle }}</view>
      <view class="price big">¥ {{ money(product.price) }}</view>
      <view class="muted">产地：{{ product.origin || '产地直发' }}　库存：{{ product.stock }}</view>
    </view>
    <view class="card">
      <view class="section-title">商品详情</view>
      <view class="desc">{{ product.description || '来自乡村的好东西，新鲜直达。' }}</view>
    </view>
    <view class="bottom">
      <view class="stepper">
        <view class="step" @click="quantity > 1 && quantity--">-</view>
        <view class="num">{{ quantity }}</view>
        <view class="step" @click="quantity < product.stock && quantity++">+</view>
      </view>
      <view class="btn-add" @click="addCart">加入购物车</view>
      <view class="btn-primary buy" @click="buyNow">立即购买</view>
    </view>
  </view>
</template>

<script>
import { api, money } from '@/utils/request.js'

export default {
  data() {
    return {
      id: 0,
      product: {},
      quantity: 1,
      money
    }
  },
  onLoad(options) {
    this.id = options.id
    this.load()
  },
  methods: {
    async load() {
      try {
        this.product = await api.getProduct(this.id)
      } catch (e) { console.log(e) }
    },
    async addCart() {
      try {
        await api.addCart({ productId: this.product.id, quantity: this.quantity })
        uni.showToast({ icon: 'success', title: '已加入购物车' })
      } catch (e) { console.log(e) }
    },
    buyNow() {
      const query = [
        'mode=buy',
        'productId=' + this.product.id,
        'quantity=' + this.quantity
      ].join('&')
      uni.navigateTo({ url: '/pages/checkout/checkout?' + query })
    }
  }
}
</script>

<style scoped>
.cover { width: 100%; height: 420rpx; background: #eef5f3; }
.name { font-size: 36rpx; font-weight: 700; }
.big { font-size: 44rpx; margin: 12rpx 0; }
.section-title { font-weight: 700; margin-bottom: 12rpx; }
.desc { color: #56726f; line-height: 1.7; }
.bottom {
  position: fixed; left: 0; right: 0; bottom: 0;
  display: flex; align-items: center; gap: 16rpx;
  background: #fff; padding: 16rpx 24rpx;
  box-shadow: 0 -4rpx 20rpx rgba(0,0,0,0.05);
}
.stepper { display: flex; align-items: center; border: 1rpx solid #dce8e5; border-radius: 8rpx; }
.step { width: 56rpx; text-align: center; font-size: 36rpx; color: #3a7d7c; }
.num { width: 48rpx; text-align: center; }
.btn-add {
  flex: 1; height: 80rpx; line-height: 80rpx; text-align: center;
  border: 2rpx solid #3a7d7c; color: #3a7d7c; border-radius: 999rpx;
}
.buy { flex: 1; }
</style>
