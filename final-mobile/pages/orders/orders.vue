<template>
  <view class="page">
    <view class="card" v-for="item in list" :key="item.id">
      <view class="head">
        <text class="muted">{{ item.orderNo }}</text>
        <text class="status">{{ item.statusText }}</text>
      </view>
      <view class="line">
        <text>下单时间：{{ item.createdAt }}</text>
        <text class="price">¥ {{ money(item.totalAmount) }}</text>
      </view>
      <view class="muted">收货人：{{ item.receiver }}　{{ item.phone }}</view>
      <view class="actions" v-if="item.status === 0">
        <view class="btn-pay" @click="pay(item)">结算</view>
      </view>
    </view>
    <view v-if="!list.length" class="card muted">还没有订单</view>
  </view>
</template>

<script>
import { api, money } from '@/utils/request.js'

export default {
  data() {
    return { list: [], money }
  },
  onShow() { this.load() },
  methods: {
    async load() {
      try {
        const token = uni.getStorageSync('token')
        if (!token) {
          this.list = []
          return
        }
        const res = await api.getOrders({ page: 1, size: 20 })
        this.list = res.list
      } catch (e) { console.log(e) }
    },
    pay(item) {
      uni.showModal({
        title: '订单待支付',
        content: '需支付 ¥' + money(item.totalAmount),
        confirmText: '结算',
        cancelText: '取消支付',
        success: async (res) => {
          if (!res.confirm) {
            uni.showToast({ icon: 'none', title: '可稍后在我的订单中结算' })
            return
          }
          try {
            await api.payOrder(item.id)
            uni.showToast({ icon: 'success', title: '支付成功' })
            this.load()
          } catch (e) { console.log(e) }
        }
      })
    }
  }
}
</script>

<style scoped>
.head { display: flex; justify-content: space-between; margin-bottom: 12rpx; }
.status { color: #3a7d7c; font-weight: 700; }
.line { display: flex; justify-content: space-between; margin-bottom: 8rpx; }
.actions { display: flex; justify-content: flex-end; margin-top: 16rpx; }
.btn-pay {
  padding: 10rpx 36rpx; border-radius: 999rpx;
  background: #3a7d7c; color: #fff; font-size: 26rpx;
}
</style>
