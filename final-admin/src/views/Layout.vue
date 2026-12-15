<template>
  <el-container class="layout">
    <el-aside width="220px" class="aside">
      <div class="logo">
        <div class="logo-main">乡村振兴助农商城</div>
        <div class="logo-sub">管理后台</div>
      </div>
      <el-menu
        :default-active="route.path"
        router
        class="menu"
        background-color="#ffffff"
        text-color="#5b6b73"
        active-text-color="#3f7d86"
      >
        <el-menu-item index="/dashboard">
          <el-icon><DataBoard /></el-icon>
          <span>首页概览</span>
        </el-menu-item>
        <el-menu-item index="/products">
          <el-icon><Goods /></el-icon>
          <span>商品管理</span>
        </el-menu-item>
        <el-menu-item index="/categories">
          <el-icon><Files /></el-icon>
          <span>分类管理</span>
        </el-menu-item>
        <el-menu-item index="/orders">
          <el-icon><List /></el-icon>
          <span>订单管理</span>
        </el-menu-item>
        <el-menu-item index="/users">
          <el-icon><User /></el-icon>
          <span>用户管理</span>
        </el-menu-item>
      </el-menu>
    </el-aside>

    <el-container>
      <el-header class="header">
        <div class="header-title">{{ route.meta.title || '管理端' }}</div>
        <div class="header-user">
          <span class="account">{{ accountName }}</span>
          <el-button size="small" text bg @click="handleLogout">退出登录</el-button>
        </div>
      </el-header>

      <el-main class="main">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { DataBoard, Goods, Files, List, User } from '@element-plus/icons-vue'
import { useUserStore } from '@/stores/user'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

const accountName = computed(() => {
  const u = userStore.user || {}
  return u.username || u.nickname || '管理员'
})

function handleLogout() {
  userStore.logout()
  router.push('/login')
}
</script>

<style scoped>
.layout {
  min-height: 100vh;
}

.aside {
  border-right: 1px solid var(--app-border);
  background: #ffffff;
}

.logo {
  height: 72px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 0 20px;
  border-bottom: 1px solid var(--app-border);
}

.logo-main {
  font-size: 15px;
  font-weight: 600;
  color: var(--app-primary);
}

.logo-sub {
  margin-top: 4px;
  font-size: 12px;
  color: var(--app-muted);
}

.menu {
  border-right: none;
}

.header {
  height: 72px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #ffffff;
  border-bottom: 1px solid var(--app-border);
}

.header-title {
  font-size: 16px;
  font-weight: 600;
}

.header-user {
  display: flex;
  align-items: center;
  gap: 14px;
}

.account {
  color: var(--app-muted);
  font-size: 13px;
}

.main {
  padding: 20px;
}
</style>
