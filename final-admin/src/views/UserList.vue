<template>
  <div>
    <h2 class="page-title">用户管理</h2>

    <el-alert
      class="placeholder-alert"
      type="info"
      :closable="false"
      title="后端暂未提供独立的用户列表接口"
      description="本页为占位页：当前仅展示本地登录账号信息。后续若后端开放 /api/admin/users 接口，可在此处接入列表。"
      show-icon
    />

    <div class="page-card">
      <h3 class="section-title">当前登录账号</h3>
      <el-descriptions :column="1" border>
        <el-descriptions-item label="账号">{{ currentUser.username || '-' }}</el-descriptions-item>
        <el-descriptions-item label="昵称">{{ currentUser.nickname || currentUser.name || '-' }}</el-descriptions-item>
        <el-descriptions-item label="手机号">{{ maskPhone(currentUser.phone) }}</el-descriptions-item>
        <el-descriptions-item label="角色">{{ currentUser.role === 1 ? '管理员' : '买家' }}</el-descriptions-item>
      </el-descriptions>

      <h3 class="section-title">本地账号占位列表</h3>
      <el-table :data="localAccounts" border stripe style="width: 100%">
        <el-table-column prop="username" label="账号" min-width="180" />
        <el-table-column label="角色" width="120">
          <template #default="{ row }">{{ row.role === 1 ? '管理员' : '买家' }}</template>
        </el-table-column>
        <el-table-column label="说明" min-width="220">
          <template #default>本地登录记录，仅作占位展示</template>
        </el-table-column>
      </el-table>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useUserStore } from '@/stores/user'

const userStore = useUserStore()
const currentUser = computed(() => userStore.user || {})
const localAccounts = ref([])

function maskPhone(phone) {
  const value = String(phone || '')
  if (value.length >= 7) {
    return `${value.slice(0, 3)}****${value.slice(-4)}`
  }
  return value || '-'
}

onMounted(() => {
  // 从本地缓存读取，作为接口未开放前的占位数据
  try {
    const stored = JSON.parse(localStorage.getItem('localUsers') || '[]')
    localAccounts.value = Array.isArray(stored) ? stored : []
  } catch {
    localAccounts.value = []
  }

  const user = userStore.user
  if (user && user.username) {
    const exists = localAccounts.value.some((item) => item.username === user.username)
    if (!exists) {
      localAccounts.value.push({ username: user.username, role: user.role })
      localStorage.setItem('localUsers', JSON.stringify(localAccounts.value))
    }
  }
})
</script>

<style scoped>
.placeholder-alert {
  margin-bottom: 16px;
}

.section-title {
  margin: 0 0 14px;
  font-size: 15px;
  font-weight: 600;
}

.section-title:not(:first-child) {
  margin-top: 24px;
}
</style>
