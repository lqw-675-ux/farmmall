<template>
  <div>
    <h2 class="page-title">商品管理</h2>

    <div class="page-card">
      <div class="toolbar">
        <el-input
          v-model="query.keyword"
          placeholder="搜索商品名称"
          clearable
          style="width: 220px"
          @keyup.enter="handleSearch"
        />
        <el-select v-model="query.categoryId" placeholder="全部分类" clearable style="width: 180px">
          <el-option v-for="c in categories" :key="c.id" :label="c.name" :value="c.id" />
        </el-select>
        <el-button type="primary" @click="handleSearch">查询</el-button>
        <el-button @click="handleReset">重置</el-button>
        <el-button type="success" class="toolbar-right" @click="openDialog()">新增商品</el-button>
      </div>

      <el-table :data="list" v-loading="loading" border stripe style="width: 100%">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column label="封面" width="90">
          <template #default="{ row }">
            <el-image
              v-if="row.cover"
              :src="row.cover"
              style="width: 56px; height: 56px"
              fit="cover"
              :preview-src-list="[row.cover]"
            />
            <span v-else class="text-muted">无图</span>
          </template>
        </el-table-column>
        <el-table-column prop="name" label="商品名称" min-width="160" show-overflow-tooltip />
        <el-table-column prop="subtitle" label="副标题" min-width="160" show-overflow-tooltip />
        <el-table-column label="分类" width="110">
          <template #default="{ row }">{{ categoryName(row.categoryId) }}</template>
        </el-table-column>
        <el-table-column prop="price" label="价格" width="100" />
        <el-table-column prop="stock" label="库存" width="90" />
        <el-table-column prop="origin" label="产地" width="120" show-overflow-tooltip />
        <el-table-column label="状态" width="90">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'info'" size="small">
              {{ row.status === 1 ? '上架' : '下架' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="openDialog(row)">编辑</el-button>
            <el-button link type="danger" @click="handleDelete(row)">删除</el-button>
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

    <el-dialog
      v-model="dialogVisible"
      :title="editingId ? '编辑商品' : '新增商品'"
      width="720px"
      destroy-on-close
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="90px">
        <el-form-item label="商品名称" prop="name">
          <el-input v-model="form.name" placeholder="请输入商品名称" />
        </el-form-item>
        <el-form-item label="副标题">
          <el-input v-model="form.subtitle" placeholder="一句话介绍商品" />
        </el-form-item>
        <el-form-item label="所属分类" prop="categoryId">
          <el-select v-model="form.categoryId" placeholder="请选择分类" style="width: 100%">
            <el-option v-for="c in categories" :key="c.id" :label="c.name" :value="c.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="价格" prop="price">
          <el-input-number v-model="form.price" :min="0" :precision="2" :step="1" style="width: 200px" />
        </el-form-item>
        <el-form-item label="库存" prop="stock">
          <el-input-number v-model="form.stock" :min="0" :step="1" style="width: 200px" />
        </el-form-item>
        <el-form-item label="商品产地">
          <el-input v-model="form.origin" placeholder="如：云南省大理州" />
        </el-form-item>
        <el-form-item label="封面地址">
          <div class="cover-row">
            <el-input v-model="form.cover" placeholder="图片 URL，如 /static/images/tea.webp" />
            <el-upload
              class="cover-upload"
              :action="uploadUrl"
              :headers="uploadHeaders"
              :show-file-list="false"
              :before-upload="beforeCoverUpload"
              :on-success="handleCoverSuccess"
              accept=".webp"
            >
              <el-button type="primary" plain>上传封面</el-button>
            </el-upload>
          </div>
          <el-image
            v-if="form.cover"
            :src="form.cover"
            fit="cover"
            class="cover-preview"
          />
        </el-form-item>
        <el-form-item label="图片列表">
          <el-input v-model="form.imagesText" placeholder="多张图片 URL，用英文逗号分隔" />
        </el-form-item>
        <el-form-item label="状态">
          <el-radio-group v-model="form.status">
            <el-radio :label="1">上架</el-radio>
            <el-radio :label="0">下架</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="商品详情">
          <el-input v-model="form.description" type="textarea" :rows="3" placeholder="商品描述" />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="handleSave">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import request from '@/utils/request'

const loading = ref(false)
const saving = ref(false)
const list = ref([])
const total = ref(0)
const categories = ref([])
const dialogVisible = ref(false)
const editingId = ref(null)
const formRef = ref(null)

const uploadUrl = `${(import.meta.env.VITE_API_BASE || 'http://localhost:3000/api').replace(/\/$/, '')}/upload/cover`
const uploadHeaders = computed(() => ({
  Authorization: `Bearer ${localStorage.getItem('token') || ''}`
}))

function beforeCoverUpload(file) {
  if (!file.name.toLowerCase().endsWith('.webp')) {
    ElMessage.error('只支持 WebP 图片，请先转换格式')
    return false
  }
  if (file.size > 3 * 1024 * 1024) {
    ElMessage.error('图片不能超过 3MB')
    return false
  }
  return true
}

function handleCoverSuccess(response) {
  if (response && response.code === 0 && response.data && response.data.url) {
    form.cover = response.data.url
    ElMessage.success('封面上传成功')
    return
  }
  ElMessage.error((response && response.message) || '上传失败')
}

const query = reactive({ page: 1, size: 10, keyword: '', categoryId: null })

const emptyForm = () => ({
  name: '',
  subtitle: '',
  categoryId: null,
  price: 0,
  stock: 0,
  cover: '',
  imagesText: '',
  description: '',
  origin: '',
  status: 1
})
const form = reactive(emptyForm())

const rules = {
  name: [{ required: true, message: '请输入商品名称', trigger: 'blur' }],
  categoryId: [{ required: true, message: '请选择分类', trigger: 'change' }]
}

function normalizeList(data) {
  if (Array.isArray(data)) return data
  if (data && Array.isArray(data.list)) return data.list
  if (data && Array.isArray(data.records)) return data.records
  return []
}

function categoryName(id) {
  const c = categories.value.find((item) => item.id === id)
  return c ? c.name : '-'
}

async function loadCategories() {
  try {
    const data = await request.get('/categories')
    categories.value = normalizeList(data)
  } catch (error) {
    // 统一错误提示已在 request 中处理
  }
}

async function loadList() {
  loading.value = true
  try {
    const params = { page: query.page, size: query.size }
    if (query.keyword) params.keyword = query.keyword
    if (query.categoryId !== null && query.categoryId !== '') params.categoryId = query.categoryId
    const data = await request.get('/products', { params })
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
  query.keyword = ''
  query.categoryId = null
  query.page = 1
  loadList()
}

function openDialog(row) {
  editingId.value = row ? row.id : null
  if (row) {
    Object.assign(form, {
      name: row.name || '',
      subtitle: row.subtitle || '',
      categoryId: row.categoryId ?? null,
      price: row.price ?? 0,
      stock: row.stock ?? 0,
      cover: row.cover || '',
      imagesText: Array.isArray(row.images) ? row.images.join(',') : row.images || '',
      description: row.description || '',
      origin: row.origin || '',
      status: row.status ?? 1
    })
  } else {
    Object.assign(form, emptyForm())
  }
  dialogVisible.value = true
}

async function handleSave() {
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  saving.value = true
  try {
    const payload = {
      categoryId: form.categoryId,
      name: form.name.trim(),
      subtitle: form.subtitle,
      price: form.price,
      stock: form.stock,
      cover: form.cover,
      images: form.imagesText
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean),
      description: form.description,
      origin: form.origin,
      status: form.status
    }
    if (editingId.value) {
      await request.put(`/products/${editingId.value}`, payload)
      ElMessage.success('修改成功')
    } else {
      await request.post('/products', payload)
      ElMessage.success('新增成功')
    }
    dialogVisible.value = false
    loadList()
  } finally {
    saving.value = false
  }
}

async function handleDelete(row) {
  try {
    await ElMessageBox.confirm(`确认删除商品「${row.name}」吗？`, '提示', {
      type: 'warning',
      confirmButtonText: '确定',
      cancelButtonText: '取消'
    })
  } catch {
    return
  }
  await request.delete(`/products/${row.id}`)
  ElMessage.success('删除成功')
  loadList()
}

onMounted(() => {
  loadCategories()
  loadList()
})
</script>

<style scoped>
.cover-row { display: flex; align-items: center; gap: 8px; width: 100%; }
.cover-upload { flex: none; }
.cover-preview {
  width: 56px;
  height: 56px;
  margin-top: 8px;
  border: 1px solid var(--app-border);
  border-radius: 4px;
}
</style>
