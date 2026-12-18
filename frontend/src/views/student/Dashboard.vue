<template>
  <div class="dashboard">
    <el-row :gutter="20">
      <el-col :span="8">
        <el-card class="info-card">
          <template #header>
            <div class="card-header">
              <span>基本信息</span>
            </div>
          </template>
          <div v-loading="loading">
            <el-descriptions :column="1" border>
              <el-descriptions-item label="学号">{{ studentInfo.student_number }}</el-descriptions-item>
              <el-descriptions-item label="姓名">{{ studentInfo.name }}</el-descriptions-item>
              <el-descriptions-item label="性别">{{ studentInfo.gender === 'male' ? '男' : '女' }}</el-descriptions-item>
              <el-descriptions-item label="学院">{{ studentInfo.college || '未填写' }}</el-descriptions-item>
              <el-descriptions-item label="专业">{{ studentInfo.major || '未填写' }}</el-descriptions-item>
              <el-descriptions-item label="班级">{{ studentInfo.class_name || '未填写' }}</el-descriptions-item>
              <el-descriptions-item label="宿舍">{{ studentInfo.dormitory?.room_number || '未分配' }}</el-descriptions-item>
              <el-descriptions-item label="床位">{{ studentInfo.bed_number || '未分配' }}</el-descriptions-item>
              <el-descriptions-item label="手机号">{{ studentInfo.phone || '未填写' }}</el-descriptions-item>
              <el-descriptions-item label="邮箱">{{ studentInfo.email || '未填写' }}</el-descriptions-item>
            </el-descriptions>
          </div>
        </el-card>
      </el-col>
      <el-col :span="16">
        <el-card class="requests-card">
          <template #header>
            <div class="card-header">
              <span>最近服务请求</span>
              <el-button type="primary" size="small" @click="$router.push('/student/my-requests')">查看全部</el-button>
            </div>
          </template>
          <div v-loading="loading">
            <el-table :data="recentRequests" style="width: 100%">
              <el-table-column prop="title" label="标题" />
              <el-table-column prop="service_type" label="类型">
                <template #default="{ row }">
                  <el-tag :type="row.service_type === 'logistics' ? 'primary' : 'success'">
                    {{ row.service_type === 'logistics' ? '后勤' : '生活' }}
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
            </el-table>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { getStudentProfile } from '@/api/student'
import { getMyServiceRequests } from '@/api/student'

const loading = ref(false)
const studentInfo = ref({})
const recentRequests = ref([])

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

const fetchStudentInfo = async () => {
  loading.value = true
  try {
    studentInfo.value = await getStudentProfile()
  } catch (error) {
    console.error('获取学生信息失败:', error)
  } finally {
    loading.value = false
  }
}

const fetchRecentRequests = async () => {
  try {
    const data = await getMyServiceRequests()
    recentRequests.value = data.slice(0, 5)
  } catch (error) {
    console.error('获取服务请求失败:', error)
  }
}

onMounted(() => {
  fetchStudentInfo()
  fetchRecentRequests()
})
</script>

<style scoped>
.dashboard {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.info-card,
.requests-card {
  margin-bottom: 20px;
}
</style>