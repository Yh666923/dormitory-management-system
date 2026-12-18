<template>
  <div class="my-requests">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>我的服务请求</span>
          <el-select v-model="statusFilter" placeholder="选择状态" style="width: 120px" @change="fetchRequests">
            <el-option label="全部" :value="null" />
            <el-option label="待处理" value="pending" />
            <el-option label="处理中" value="processing" />
            <el-option label="已完成" value="completed" />
            <el-option label="已拒绝" value="rejected" />
          </el-select>
        </div>
      </template>
      <el-table :data="requests" v-loading="loading" style="width: 100%">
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
        <el-table-column prop="handle_time" label="处理时间">
          <template #default="{ row }">
            {{ formatDate(row.handle_time) }}
          </template>
        </el-table-column>
        <el-table-column prop="handle_remark" label="处理备注" />
        <el-table-column label="操作" width="100">
          <template #default="{ row }">
            <el-button type="danger" size="small" @click="handleCancel(row)" :disabled="row.status !== 'pending'">取消</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { getMyServiceRequests, cancelServiceRequest } from '@/api/student'
import { ElMessage, ElMessageBox } from 'element-plus'

const loading = ref(false)
const requests = ref([])
const statusFilter = ref(null)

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
    const params = {}
    if (statusFilter.value) {
      params.status = statusFilter.value
    }
    requests.value = await getMyServiceRequests(params)
  } catch (error) {
    console.error('获取服务请求失败:', error)
  } finally {
    loading.value = false
  }
}

const handleCancel = async (row) => {
  try {
    await ElMessageBox.confirm('确定要取消该请求吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await cancelServiceRequest(row.id)
    ElMessage.success('取消成功')
    fetchRequests()
  } catch (error) {
    console.log('取消操作')
  }
}

onMounted(() => {
  fetchRequests()
})
</script>

<style scoped>
.my-requests {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>