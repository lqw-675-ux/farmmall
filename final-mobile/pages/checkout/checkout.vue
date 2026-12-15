<template>
  <view class="page">
    <view class="card">
      <view class="section-title">收货信息</view>
      <input class="input" v-model="form.receiver" placeholder="收货人" />
      <input class="input" v-model="form.phone" placeholder="手机号" type="number" />
      <input class="input" v-model="form.address" placeholder="详细地址" />
    </view>
    <view class="card">
      <view class="section-title">商品清单</view>
      <view v-for="item in list" :key="item.id" class="line">
        <text>{{ item.productName }} × {{ item.quantity }}</text>
        <text class="price">¥ {{ money(item.subtotal) }}</text>
      </view>
      <view class="total">合计：<text class="price">¥ {{ money(total) }}</text></view>
    </view>
    <view class="btn-primary" @click="submit">{{ submitting ? '提交中...' : '提交订单' }}</view>
  </view>
</template>

<script>
import { api, money } from '@/utils/request.js'

export default {
  data() {
    return {
      mode: 'cart',
      productId: 0,
      quantity: 1,
      cartIds: [],
      list: [],
      form: { receiver: '', phone: '', address: '' },
      submitting: false,
      money
    }
  },
  computed: {
    total() {
      return this.list.reduce((sum, i) => sum + Number(i.subtotal || 0), 0)
    }
  },
  async onLoad(options) {
    this.mode = options.mode || 'cart'
    this.productId = Number(options.productId || 0)
    this.quantity = Number(options.quantity || 1)
    this.cartIds = String(options.cartIds || '')
      .split(',')
      .map((v) => Number(v))
      .filter((v) => Number.isInteger(v) && v > 0)

    try {
      if (this.mode === 'buy') {
        const product = await api.getProduct(this.productId)
        this.list = [{
          id: 'direct',
          productName: product.name,
          price: product.price,
          quantity: this.quantity,
          subtotal: Number((Number(product.price) * this.quantity).toFixed(2)),
          cover: product.cover
        }]
      } else {
        const cart = await api.getCart()
        this.list = this.cartIds.length
          ? cart.filter((item) => this.cartIds.includes(Number(item.id)))
          : cart
      }
    } catch (e) { console.log(e) }
  },
  methods: {
    async submit() {
      if (this.submitting) return
      if (!this.form.receiver || !this.form.phone || !this.form.address) {
        uni.showToast({ icon: 'none', title: '请填完整收货信息' })
        return
      }
      if (!this.list.length) {
        uni.showToast({ icon: 'none', title: '没有可结算的商品' })
        return
      }

      this.submitting = true
      try {
        let order
        if (this.mode === 'buy') {
          order = await api.createDirectOrder({
            productId: this.productId,
            quantity: this.quantity,
            ...this.form
          })
        } else {
          order = await api.createOrder({
            ...this.form,
            cartIds: this.cartIds.length ? this.cartIds : undefined
          })
        }
        this.showPayDialog(order)
      } catch (e) {
        console.log(e)
      } finally {
        this.submitting = false
      }
    },
    showPayDialog(order) {
      uni.showModal({
        title: '订单待支付',
        content: '需支付 ¥' + money(order.totalAmount),
        confirmText: '结算',
        cancelText: '取消支付',
        success: async (res) => {
          if (res.confirm) {
            try {
              await api.payOrder(order.id)
              uni.showToast({ icon: 'success', title: '支付成功' })
            } catch (e) {
              console.log(e)
            }
          } else {
            uni.showToast({ icon: 'none', title: '订单已生成，可在我的订单中结算' })
          }
          setTimeout(() => {
            uni.redirectTo({ url: '/pages/orders/orders' })
          }, 800)
        }
      })
    }
  }
}
</script>

<style scoped>
.section-title { font-weight: 700; margin-bottom: 16rpx; }
.input { height: 80rpx; border-bottom: 1rpx solid #e5eeeb; margin-bottom: 12rpx; }
.line { display: flex; justify-content: space-between; padding: 12rpx 0; font-size: 26rpx; }
.total { text-align: right; margin-top: 16rpx; font-size: 30rpx; }
</style>
