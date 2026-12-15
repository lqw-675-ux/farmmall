import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useUserStore = defineStore('user', () => {
  // 初始化时从 localStorage 恢复，刷新页面不丢登录态
  const token = ref(localStorage.getItem('token') || '')
  const user = ref(JSON.parse(localStorage.getItem('user') || 'null'))

  function setLogin(data) {
    token.value = data.token || ''
    user.value = data.user || null
    localStorage.setItem('token', token.value)
    localStorage.setItem('user', JSON.stringify(user.value || {}))
  }

  function logout() {
    token.value = ''
    user.value = null
    localStorage.removeItem('token')
    localStorage.removeItem('user')
  }

  return { token, user, setLogin, logout }
})
