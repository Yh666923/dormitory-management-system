<template>
  <div class="service-requests">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>服务请求管理</span>
          <div>
            <el-button @click="handleExport" style="margin-right: 10px">导出 CSV</el-button>
            <el-select v-model="filters.service_type" placeholder="服务类型" style="width: 120px; margin-right: 10px" @change="fetchRequests">
              <el-option label="全部" :value="null" />
              <el-option label="后勤服务" value="logistics" />
              <el-option label="生活服务" value="life" />
            </el-select>
            <el-select v-model="filters.status" placeholder="状态" style="width: 120px" @change="fetchRequests">
              <el-option label="全部" :value="null" />
              <el-option label="待处理" value="pending" />
              <el-option label="处理中" value="processing" />
              <el-option label="已完成" value="completed" />
              <el-option label="已拒绝" value="rejected" />
            </el-select>
          </div>
        </div>
      </template>
      <el-table :data="requests" v-loading="loading" style="width: 100%">
        <el-table-column type="index" label="序号" width="80" />
        <el-table-column prop="student.name" label="学生姓名" />
        <el-table-column prop="student.student_number" label="学号" />
        <el-table-column prop="title" label="标题" />
        <el-table-column prop="service_type" label="服务类型">
          <template #default="{ row }">
            <el-tag :type="row.service_type === 'logistics' ? 'primary' : 'success'">
              {{ row.service_type === 'logistics' ? '后勤服务' : '生活服务' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="priority" label="优先级">
          <template #default="{ row }">
            <el-tag :type="getPriorityType(row.priority)">
              {{ getPriorityText(row.priority) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="创建时间">
          <template #default="{ row }">
            {{ formatDate(row.createdAt) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150">
          <template #default="{ row }">
            <el-button type="primary" size="small" @click="handleProcess(row)" :disabled="row.status !== 'pending'">处理</el-button>
          </template>
        </el-table-column>
      </el-table>
      <el-pagination
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :total="total"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        style="margin-top: 20px; justify-content: flex-end"
        @size-change="fetchRequests"
        @current-change="fetchRequests"
      />
    </el-card>

    <el-dialog v-model="dialogVisible" title="处理服务请求" width="500px">
      <el-form :model="form" label-width="100px">
        <el-form-item label="学生姓名">
          <el-input v-model="form.studentName" disabled />
        </el-form-item>
        <el-form-item label="学号">
          <el-input v-model="form.studentNumber" disabled />
        </el-form-item>
        <el-form-item label="标题">
          <el-input v-model="form.title" disabled />
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="form.description" type="textarea" :rows="3" disabled />
        </el-form-item>
        <el-form-item label="处理结果">
          <el-select v-model="form.status" style="width: 100%">
            <el-option label="处理中" value="processing" />
            <el-option label="已完成" value="completed" />
            <el-option label="已拒绝" value="rejected" />
          </el-select>
        </el-form-item>
        <el-form-item label="处理备注">
          <el-input v-model="form.handle_remark" type="textarea" :rows="3" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitLoading">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted, reactive } from 'vue'
import { getServiceRequests, handleServiceRequest } from '@/api/admin'
import { ElMessage } from 'element-plus'
import { exportCsv } from '@/utils/exportCsv'

const loading = ref(false)
const submitLoading = ref(false)
const dialogVisible = ref(false)
const requests = ref([])
const total = ref(0)
const currentPage = ref(1)
const pageSize = ref(10)

const filters = reactive({
  service_type: null,
  status: null
})

const handleExport = () => {
  exportCsv('service-requests.csv', [
    { label: '学生姓名', value: row => row.student?.name },
    { label: '学号', value: row => row.student?.student_number },
    { label: '标题', value: row => row.title },
    { label: '服务类型', value: row => row.service_type === 'logistics' ? '后勤服务' : '生活服务' },
    { label: '优先级', value: row => getPriorityText(row.priority) },
    { label: '状态', value: row => getStatusText(row.status) },
    { label: '创建时间', value: row => formatDate(row.createdAt) }
  ], requests.value)
  ElMessage.success('导出成功')
}

const form = reactive({
  id: null,
  studentName: '',
  studentNumber: '',
  title: '',
  description: '',
  status: 'processing',
  handle_remark: ''
})

const getPriorityType = (priority) => {
  const types = {
    low: 'info',
    medium: 'warning',
    high: 'danger'
  }
  return types[priority] || 'info'
}

const getPriorityText = (priority) => {
  const texts = {
    low: '低',
    medium: '中',
    high: '高'
  }
  return texts[priority] || priority
}

const getStatusType = (status) => {
  const types = {
    pending: 'warning',
    processing: 'primary',
    completed: 'success',
    rejected: 'danger'
  }
  return types[status] || 'info'
}

const getStatusText = (status) => {
  const texts = {
    pending: '待处理',
    processing: '处理中',
    completed: '已完成',
    rejected: '已拒绝'
  }
  return texts[status] || status
}

const formatDate = (date) => {
  if (!date) return ''
  return new Date(date).toLocaleString('zh-CN')
}

const fetchRequests = async () => {
  loading.value = true
  try {
    const params = {
      page: currentPage.value,
      pageSize: pageSize.value,
      ...filters
    }
    const data = await getServiceRequests(params)
    requests.value = data.data
    total.value = data.total
  } catch (error) {
    console.error('获取服务请求列表失败:', error)
  } finally {
    loading.value = false
  }
}

const handleProcess = (row) => {
  Object.assign(form, {
    id: row.id,
    studentName: row.student.name,
    studentNumber: row.student.student_number,
    title: row.title,
    description: row.description,
    status: 'processing',
    handle_remark: ''
  })
  dialogVisible.value = true
}

const handleSubmit = async () => {
  submitLoading.value = true
  try {
    await handleServiceRequest(form.id, {
      status: form.status,
      handle_remark: form.handle_remark
    })
    ElMessage.success('处理成功')
    dialogVisible.value = false
    fetchRequests()
  } catch (error) {
    console.error('处理失败:', error)
  } finally {
    submitLoading.value = false
  }
}

onMounted(() => {
  fetchRequests()
})
</script>

<style scoped>
.service-requests {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>
