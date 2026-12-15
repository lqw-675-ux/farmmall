// 统一请求封装：和 PC 管理端共用同一套后端接口
// 手机/模拟器调不通时，把 localhost 改成电脑局域网 IP
const BASE_URL = 'http://localhost:3000/api'

export function request(options) {
  return new Promise((resolve, reject) => {
    const token = uni.getStorageSync('token')
    uni.request({
      url: BASE_URL + options.url,
      method: options.method || 'GET',
      data: options.data || {},
      header: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: 'Bearer ' + token } : {}),
        ...(options.header || {})
      },
      success: (res) => {
        const body = res.data
        if (body && body.code === 0) {
          resolve(body.data)
          return
        }
        if (body && body.code === 40101) {
          uni.removeStorageSync('token')
          uni.removeStorageSync('user')
          uni.showToast({ icon: 'none', title: '请先登录' })
          setTimeout(() => {
            uni.navigateTo({ url: '/pages/login/login' })
          }, 800)
        }
        uni.showToast({
          icon: 'none',
          title: (body && body.message) || '请求失败'
        })
        reject(body || res)
      },
      fail: () => {
        uni.showToast({ icon: 'none', title: '网络错误，检查后端是否启动' })
        reject(new Error('network error'))
      }
    })
  })
}

export const api = {
  getCategories: () => request({ url: '/categories' }),
  getProducts: (params = {}) => request({ url: '/products', data: params }),
  getProduct: (id) => request({ url: '/products/' + id }),
  login: (data) => request({ url: '/auth/login', method: 'POST', data }),
  register: (data) => request({ url: '/auth/register', method: 'POST', data }),
  getCart: () => request({ url: '/cart' }),
  addCart: (data) => request({ url: '/cart', method: 'POST', data }),
  updateCart: (id, quantity) => request({ url: '/cart/' + id, method: 'PUT', data: { quantity } }),
  removeCart: (id) => request({ url: '/cart/' + id, method: 'DELETE' }),
  createOrder: (data) => request({ url: '/orders', method: 'POST', data }),
  createDirectOrder: (data) => request({ url: '/orders/direct', method: 'POST', data }),
  payOrder: (id) => request({ url: '/orders/' + id + '/pay', method: 'PUT' }),
  getOrders: (params = {}) => request({ url: '/orders', data: params })
}

export function money(value) {
  return Number(value || 0).toFixed(2)
}
