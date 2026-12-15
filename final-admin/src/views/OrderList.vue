<template>
  <div>
    <h2 class="page-title">订单管理</h2>

    <div class="page-card">
      <div class="toolbar">
        <el-select v-model="query.status" placeholder="全部状态" clearable style="width: 180px" @change="handleSearch">
          <el-option v-for="item in statusOptions" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
        <el-button @click="handleReset">重置</el-button>
        <span class="text-muted">收货手机号已脱敏显示</span>
      </div>

      <el-table :data="list" v-loading="loading" border stripe style="width: 100%">
        <el-table-column prop="id" label="订单ID" width="100" />
        <el-table-column prop="orderNo" label="订单号" min-width="180" show-overflow-tooltip />
        <el-table-column label="下单账号" min-width="140">
          <template #default="{ row }">{{ row.username || row.buyerName || row.userId || '-' }}</template>
        </el-table-column>
        <el-table-column label="收货手机号" width="150">
          <template #default="{ row }">{{ maskPhone(row.phone || row.receiverPhone || row.address?.phone) }}</template>
        </el-table-column>
        <el-table-column prop="totalAmount" label="金额" width="110">
          <template #default="{ row }">{{ row.totalAmount ?? row.amount ?? '-' }}</template>
        </el-table-column>
        <el-table-column prop="createdAt" label="下单时间" min-width="170" />
        <el-table-column label="状态" width="160">
          <template #default="{ row }">
            <el-select
              :model-value="row.status"
              size="small"
              style="width: 120px"
              @change="(value) => handleStatusChange(row, value)"
            >
              <el-option v-for="item in statusOptions" :key="item.value" :label="item.label" :value="item.value" />
            </el-select>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrap">
        <el-pagination
          background
          layout="total, sizes, prev, pager, next"
          :total="total"
          v-model:current-page="query.page"
          v-model:page-size="query.size"
          :page-sizes="[10, 20, 50]"
          @current-change="loadList"
          @size-change="loadList"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import request from '@/utils/request'

const loading = ref(false)
const list = ref([])
const total = ref(0)

const statusOptions = [
  { value: 0, label: '待支付' },
  { value: 1, label: '待发货' },
  { value: 2, label: '待收货' },
  { value: 3, label: '已完成' },
  { value: 4, label: '已取消' }
]

const query = reactive({ page: 1, size: 10, status: null })

function normalizeList(data) {
  if (Array.isArray(data)) return data
  if (data && Array.isArray(data.list)) return data.list
  if (data && Array.isArray(data.records)) return data.records
  return []
}

function statusLabel(value) {
  const item = statusOptions.find((s) => s.value === value)
  return item ? item.label : '-'
}

function maskPhone(phone) {
  const value = String(phone || '')
  if (value.length >= 7) {
    return `${value.slice(0, 3)}****${value.slice(-4)}`
  }
  return value || '-'
}

async function loadList() {
  loading.value = true
  try {
    const params = { page: query.page, size: query.size }
    if (query.status !== null && query.status !== '') params.status = query.status
    const data = await request.get('/admin/orders', { params })
    list.value = normalizeList(data)
    total.value = data?.total ?? list.value.length
  } catch (error) {
    // 统一错误提示已在 request 中处理
  } finally {
    loading.value = false
  }
}

function handleSearch() {
  query.page = 1
  loadList()
}

function handleReset() {
  query.status = null
  query.page = 1
  loadList()
}

async function handleStatusChange(row, value) {
  try {
    await request.put(`/admin/orders/${row.id}/status`, { status: value })
    row.status = value
    ElMessage.success(`已更新为「${statusLabel(value)}」`)
  } catch (error) {
    // 失败时不改本地状态，重新拉取保证与后端一致
    loadList()
  }
}

onMounted(loadList)
</script>
