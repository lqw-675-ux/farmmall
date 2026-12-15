<template>
  <view class="page">
    <view class="card user">
      <view class="avatar">农</view>
      <view v-if="user.id">
        <view class="name">{{ user.username }}</view>
        <view class="muted">{{ user.phone }}</view>
      </view>
      <view v-else>
        <view class="name">未登录</view>
        <view class="muted">登录后可购物车下单</view>
      </view>
    </view>

    <view class="card">
      <view class="menu" @click="go('/pages/orders/orders')">
        <text>我的订单</text>
        <view class="menu-right">
          <text class="pay-pill" @click.stop="go('/pages/cart/cart')">结算</text>
          <text>›</text>
        </view>
      </view>
      <view class="menu" @click="go('/pages/cart/cart')">购物车 <text>›</text></view>
      <view class="menu" @click="go('/pages/login/login')">{{ user.id ? '切换账号' : '登录 / 注册' }} <text>›</text></view>
    </view>

    <view class="card" v-if="user.id">
      <view class="btn-logout" @click="logout">退出登录</view>
    </view>
  </view>
</template>

<script>
export default {
  data() {
    return { user: {} }
  },
  onShow() {
    this.user = uni.getStorageSync('user') || {}
  },
  methods: {
    go(url) { uni.navigateTo({ url }) },
    logout() {
      uni.removeStorageSync('token')
      uni.removeStorageSync('user')
      this.user = {}
      uni.showToast({ icon: 'success', title: '已退出' })
    }
  }
}
</script>

<style scoped>
.user { display: flex; align-items: center; gap: 24rpx; }
.avatar {
  width: 100rpx; height: 100rpx; border-radius: 50%;
  background: #3a7d7c; color: #fff; font-size: 44rpx;
  display: flex; align-items: center; justify-content: center;
}
.name { font-size: 32rpx; font-weight: 700; }
.menu {
  display: flex; justify-content: space-between; align-items: center;
  padding: 24rpx 0; border-bottom: 1rpx solid #eef5f3;
}
.menu-right { display: flex; align-items: center; gap: 16rpx; }
.pay-pill {
  padding: 6rpx 24rpx; border-radius: 999rpx;
  background: #eef5f3; color: #3a7d7c; font-size: 24rpx;
}
.btn-logout { text-align: center; color: #a85845; padding: 16rpx; }
</style>
