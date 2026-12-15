<template>
  <div class="login-page">
    <div class="login-box page-card">
      <h1 class="login-title">乡村振兴助农商城</h1>
      <p class="login-subtitle">管理端登录</p>

      <el-form ref="formRef" :model="form" :rules="rules" label-width="70px" @keyup.enter="handleLogin">
        <el-form-item label="账号" prop="username">
          <el-input v-model="form.username" placeholder="演示账号：farm_admin" clearable />
        </el-form-item>
        <el-form-item label="密码" prop="password">
          <el-input v-model="form.password" type="password" placeholder="请输入密码" show-password clearable />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" class="login-btn" :loading="loading" @click="handleLogin">登 录</el-button>
        </el-form-item>
      </el-form>

      <el-alert
        class="login-tip"
        type="info"
        :closable="false"
        title="执行 seed.sql 后，管理员账号 farm_admin，密码 admin123456。买家账号 buyer01，密码 123456。"
      />
    </div>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import request from '@/utils/request'
import { useUserStore } from '@/stores/user'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

const formRef = ref(null)
const loading = ref(false)
const form = reactive({ username: '', password: '' })

const rules = {
  username: [{ required: true, message: '请输入账号', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }]
}

async function handleLogin() {
  if (!formRef.value) return
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  loading.value = true
  try {
    const data = await request.post('/auth/login', {
      username: form.username.trim(),
      password: form.password
    })
    userStore.setLogin(data)

    // 后端角色：0 买家，1 管理员。买家账号不允许进入管理端
    if (data?.user?.role !== undefined && data.user.role !== 1) {
      userStore.logout()
      ElMessage.error('该账号不是管理员，无法登录管理端')
      return
    }

    ElMessage.success('登录成功')
    router.push(route.query.redirect || '/dashboard')
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background:
    linear-gradient(135deg, rgba(238, 243, 244, 0.92) 0%, rgba(226, 236, 236, 0.88) 100%),
    url('/static/images/banner.webp') center / cover no-repeat;
}

.login-box {
  width: 420px;
  padding: 36px 36px 28px;
  box-shadow: 0 8px 30px rgba(63, 125, 134, 0.08);
}

.login-title {
  margin: 0;
  text-align: center;
  font-size: 22px;
  font-weight: 600;
  color: var(--app-primary);
}

.login-subtitle {
  margin: 8px 0 28px;
  text-align: center;
  color: var(--app-muted);
}

.login-btn {
  width: 100%;
}

.login-tip {
  margin-top: 4px;
}
</style>
