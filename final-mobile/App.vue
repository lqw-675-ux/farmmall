<script>
export default {
  onLaunch() {
    // 演示账号登录后 token 存在本地，刷新不丢
    const token = uni.getStorageSync('token')
    if (!token) {
      uni.removeStorageSync('user')
    }
  }
}
</script>

<style>
page {
  background: #f5f8f7;
  color: #263b3a;
  font-size: 28rpx;
}
.page {
  padding: 24rpx;
}
.card {
  background: #fff;
  border-radius: 20rpx;
  padding: 24rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 4rpx 16rpx rgba(31, 89, 86, 0.06);
}
.muted {
  color: #849795;
  font-size: 24rpx;
}
.price {
  color: #c4552f;
  font-weight: 700;
}
.btn-primary {
  background: #3a7d7c;
  color: #fff;
  border-radius: 999rpx;
  height: 80rpx;
  line-height: 80rpx;
  text-align: center;
  font-size: 30rpx;
}
.btn-primary:active {
  opacity: 0.85;
}
</style>
