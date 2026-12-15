import axios from 'axios'
import { ElMessage } from 'element-plus'

// 统一请求封装：所有接口都通过这里的实例发出
const request = axios.create({
  baseURL: import.meta.env.VITE_API_BASE || 'http://localhost:3000/api',
  timeout: 10000
})

// 请求拦截器：带上登录 token
request.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// 响应拦截器：按后端统一结构 { code, message, data } 处理
request.interceptors.response.use(
  (response) => {
    const res = response.data

    // 兼容直接返回 data 的情况（后端约定始终带 code，这里做兜底）
    if (res == null || typeof res.code !== 'number') {
      return res
    }

    if (res.code === 0) {
      return res.data
    }

    // 未登录 / 登录失效：清 token 并回到登录页
    if (res.code === 40101) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      ElMessage.error(res.message || '登录已失效，请重新登录')
      if (window.location.pathname !== '/login') {
        window.location.href = '/login'
      }
      return Promise.reject(new Error(res.message || '未登录'))
    }

    ElMessage.error(res.message || '请求失败')
    return Promise.reject(new Error(res.message || '请求失败'))
  },
  (error) => {
    if (error.response) {
      const status = error.response.status
      const messages = {
        400: '请求参数错误',
        401: '未登录或登录已过期',
        403: '没有权限访问',
        404: '请求的接口不存在',
        500: '服务内部错误'
      }
      ElMessage.error(messages[status] || `请求失败（${status}）`)
    } else {
      // 常见于后端未启动、地址写错、跨域未放行
      ElMessage.error('网络连接失败，请检查后端服务是否已启动')
    }
    return Promise.reject(error)
  }
)

export default request
