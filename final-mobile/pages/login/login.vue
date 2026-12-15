<template>
  <view class="page">
    <view class="card">
      <view class="tabs">
        <view :class="{ active: mode === 'login' }" @click="mode = 'login'">登录</view>
        <view :class="{ active: mode === 'register' }" @click="mode = 'register'">注册</view>
      </view>
      <input class="input" v-model="form.username" placeholder="用户名" />
      <input class="input" v-model="form.password" placeholder="密码（至少6位）" password />
      <input v-if="mode === 'register'" class="input" v-model="form.phone" placeholder="手机号" type="number" />
      <view class="btn-primary" @click="submit">{{ mode === 'login' ? '登录' : '注册并登录' }}</view>
      <view class="muted tip">演示：注册后用管理员账号可在 PC 端管理商品</view>
    </view>
  </view>
</template>

<script>
import { api } from '@/utils/request.js'

export default {
  data() {
    return {
      mode: 'login',
      form: { username: '', password: '', phone: '' }
    }
  },
  methods: {
    async submit() {
      if (!this.form.username || !this.form.password) {
        uni.showToast({ icon: 'none', title: '请填写用户名和密码' })
        return
      }
      try {
        if (this.mode === 'register') {
          await api.register(this.form)
        }
        const data = await api.login({
          username: this.form.username,
          password: this.form.password
        })
        uni.setStorageSync('token', data.token)
        uni.setStorageSync('user', data.user)
        uni.showToast({ icon: 'success', title: '登录成功' })
        setTimeout(() => uni.navigateBack(), 700)
      } catch (e) { console.log(e) }
    }
  }
}
</script>

<style scoped>
.tabs { display: flex; margin-bottom: 24rpx; }
.tabs view { flex: 1; text-align: center; padding: 20rpx; color: #849795; }
.tabs .active { color: #3a7d7c; font-weight: 700; border-bottom: 4rpx solid #3a7d7c; }
.input { height: 88rpx; border-bottom: 1rpx solid #e5eeeb; margin-bottom: 16rpx; }
.tip { margin-top: 24rpx; text-align: center; }
</style>
