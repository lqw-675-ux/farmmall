<template>
  <view class="page cart-page">
    <view class="card" v-for="item in list" :key="item.id">
      <view class="row">
        <view class="check" :class="{ checked: selectedIds.includes(item.id) }" @click="toggle(item)">
          <text v-if="selectedIds.includes(item.id)">✓</text>
        </view>
        <image class="cover" :src="item.cover || '/static/placeholder.png'" mode="aspectFill"></image>
        <view class="info">
          <view class="name">{{ item.productName }}</view>
          <view class="price">¥ {{ money(item.price) }}</view>
          <view class="ops">
            <view class="step" @click="minus(item)">-</view>
            <view class="num">{{ item.quantity }}</view>
            <view class="step" @click="plus(item)">+</view>
            <view class="del" @click="remove(item)">删除</view>
          </view>
        </view>
      </view>
    </view>
    <view v-if="!list.length" class="card muted">购物车是空的，去首页逛逛吧</view>

    <view class="footer" v-if="list.length">
      <view class="select-all" @click="toggleAll">
        <view class="check" :class="{ checked: allSelected }">
          <text v-if="allSelected">✓</text>
        </view>
        <text>全选</text>
      </view>
      <view class="sum">合计：<text class="price">¥ {{ money(total) }}</text></view>
      <view class="btn-primary submit" :class="{ disabled: !selectedIds.length }" @click="submitOrder">提交订单</view>
    </view>
  </view>
</template>

<script>
import { api, money } from '@/utils/request.js'

export default {
  data() {
    return { list: [], selectedIds: [], money }
  },
  computed: {
    selectedList() {
      return this.list.filter((item) => this.selectedIds.includes(item.id))
    },
    total() {
      return this.selectedList.reduce((sum, i) => sum + Number(i.subtotal || 0), 0)
    },
    allSelected() {
      return this.list.length > 0 && this.selectedIds.length === this.list.length
    }
  },
  onShow() { this.load() },
  methods: {
    async load() {
      try {
        const token = uni.getStorageSync('token')
        if (!token) {
          this.list = []
          this.selectedIds = []
          return
        }
        this.list = await api.getCart()
        this.selectedIds = this.list.map((item) => item.id)
      } catch (e) { console.log(e) }
    },
    toggle(item) {
      const index = this.selectedIds.indexOf(item.id)
      if (index >= 0) {
        this.selectedIds.splice(index, 1)
      } else {
        this.selectedIds.push(item.id)
      }
    },
    toggleAll() {
      this.selectedIds = this.allSelected ? [] : this.list.map((item) => item.id)
    },
    async plus(item) {
      if (item.quantity >= item.stock) {
        uni.showToast({ icon: 'none', title: '库存不足' })
        return
      }
      try { this.list = await api.updateCart(item.id, item.quantity + 1) } catch (e) { console.log(e) }
    },
    async minus(item) {
      if (item.quantity <= 1) return
      try { this.list = await api.updateCart(item.id, item.quantity - 1) } catch (e) { console.log(e) }
    },
    async remove(item) {
      try {
        this.list = await api.removeCart(item.id)
        this.selectedIds = this.selectedIds.filter((id) => id !== item.id)
      } catch (e) { console.log(e) }
    },
    checkout() {
      if (!this.selectedIds.length) {
        uni.showToast({ icon: 'none', title: '请先选择商品' })
        return
      }
      uni.navigateTo({
        url: '/pages/checkout/checkout?cartIds=' + this.selectedIds.join(',')
      })
    },
    submitOrder() {
      this.checkout()
    }
  }
}
</script>

<style scoped>
.cart-page { padding-bottom: 200rpx; }
.row { display: flex; align-items: center; }
.check {
  width: 40rpx; height: 40rpx; border-radius: 50%;
  border: 2rpx solid #cfe0dc; margin-right: 16rpx;
  display: flex; align-items: center; justify-content: center;
  color: #fff; font-size: 26rpx;
}
.check.checked { background: #3a7d7c; border-color: #3a7d7c; }
.cover { width: 140rpx; height: 140rpx; border-radius: 12rpx; background: #eef5f3; }
.info { flex: 1; margin-left: 20rpx; }
.name { font-weight: 600; }
.ops { display: flex; align-items: center; margin-top: 16rpx; }
.step { width: 48rpx; text-align: center; border: 1rpx solid #dce8e5; color: #3a7d7c; }
.num { width: 56rpx; text-align: center; }
.del { margin-left: auto; color: #a85845; font-size: 24rpx; }
.footer {
  position: fixed; left: 0; right: 0; bottom: var(--window-bottom); background: #fff;
  padding: 20rpx 24rpx; display: flex; align-items: center; gap: 20rpx;
  box-shadow: 0 -4rpx 20rpx rgba(0,0,0,0.05);
  z-index: 10;
}
.select-all { display: flex; align-items: center; gap: 8rpx; font-size: 26rpx; }
.select-all .check { margin-right: 0; }
.sum { flex: 1; text-align: right; font-size: 26rpx; }
.submit { width: 200rpx; }
.submit.disabled { opacity: 0.5; }
</style>
