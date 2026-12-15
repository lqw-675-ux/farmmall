<template>
  <div>
    <h2 class="page-title">首页概览</h2>
    <el-row :gutter="16">
      <el-col :span="8">
        <div class="page-card stat-card">
          <div class="stat-label">商品总数</div>
          <div class="stat-value">{{ productTotal }}</div>
        </div>
      </el-col>
      <el-col :span="8">
        <div class="page-card stat-card">
          <div class="stat-label">订单总数</div>
          <div class="stat-value">{{ orderTotal }}</div>
        </div>
      </el-col>
      <el-col :span="8">
        <div class="page-card stat-card">
          <div class="stat-label">当前账号</div>
          <div class="stat-value stat-text">{{ accountName }}</div>
        </div>
      </el-col>
    </el-row>

    <div class="page-card welcome-card">
      <h3>欢迎使用管理端</h3>
      <p class="text-muted">左侧菜单可管理商品、分类、订单，并查看当前登录账号信息。</p>
      <p class="text-muted">数据统计来自后端接口，若显示 0 请确认后端服务已启动。</p>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import request from '@/utils/request'
import { useUserStore } from '@/stores/user'

const userStore = useUserStore()
const productTotal = ref(0)
const orderTotal = ref(0)

const accountName = computed(() => {
  const u = userStore.user || {}
  return u.username || u.nickname || '管理员'
})

async function loadStats() {
  try {
    // 只取一页数据，读取 total 字段作为总数
    const [products, orders] = await Promise.all([
      request.get('/products', { params: { page: 1, size: 1 } }),
      request.get('/admin/orders', { params: { page: 1, size: 1 } })
    ])
    productTotal.value = products?.total ?? 0
    orderTotal.value = orders?.total ?? 0
  } catch (error) {
    // 请求封装已统一提示错误，这里不重复弹窗
  }
}

onMounted(loadStats)
</script>

<style scoped>
.stat-card {
  padding: 22px 24px;
}

.stat-label {
  color: var(--app-muted);
  font-size: 13px;
}

.stat-value {
  margin-top: 10px;
  font-size: 30px;
  font-weight: 600;
  color: var(--app-primary);
}

.stat-text {
  font-size: 20px;
  padding-top: 6px;
}

.welcome-card {
  margin-top: 16px;
}

.welcome-card h3 {
  margin: 0 0 10px;
  font-size: 16px;
}

.welcome-card p {
  margin: 6px 0;
}
</style>
