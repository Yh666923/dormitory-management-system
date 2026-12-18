<template>
  <div class="dashboard">
    <div class="dashboard-toolbar">
      <span class="dashboard-title">系统概览</span>
      <el-button :loading="loading" @click="fetchStatistics">刷新</el-button>
    </div>
    <el-row :gutter="20">
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon building">
              <el-icon :size="40"><OfficeBuilding /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.totalBuildings }}</div>
              <div class="stat-label">楼宇总数</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon dormitory">
              <el-icon :size="40"><House /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.totalDormitories }}</div>
              <div class="stat-label">宿舍总数</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon student">
              <el-icon :size="40"><User /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.activeStudents }}</div>
              <div class="stat-label">在校学生</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon request">
              <el-icon :size="40"><Document /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.pendingRequests }}</div>
              <div class="stat-label">待处理请求</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" style="margin-top: 20px">
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>楼宇宿舍分布</span>
          </template>
          <div v-loading="loading">
            <el-table :data="statistics.dormitoriesByBuilding" style="width: 100%">
              <el-table-column prop="name" label="楼宇名称" />
              <el-table-column prop="total_rooms" label="房间数" />
              <el-table-column label="宿舍状态">
                <template #default="{ row }">
                  <el-tag v-for="dorm in row.dormitories" :key="dorm.id" size="small" style="margin-right: 5px">
                    {{ dorm.room_number }}: {{ dorm.occupied }}/{{ dorm.capacity }}
                  </el-tag>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>服务请求统计</span>
          </template>
          <div v-loading="loading">
            <div v-for="row in statusRows" :key="row.status" class="status-row">
              <div class="status-label">
                <el-tag :type="getStatusType(row.status)">{{ getStatusText(row.status) }}</el-tag>
                <strong>{{ row.count }}</strong>
              </div>
              <el-progress
                :percentage="statusPercentage(row.count)"
                :status="row.status === 'completed' ? 'success' : row.status === 'rejected' ? 'exception' : undefined"
                :stroke-width="12"
              />
            </div>
            <el-empty v-if="statusRows.length === 0" description="暂无服务请求" />
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { getStatistics } from '@/api/admin'

const loading = ref(false)
const statistics = ref({
  totalBuildings: 0,
  totalDormitories: 0,
  totalStudents: 0,
  activeStudents: 0,
  totalUsers: 0,
  pendingRequests: 0,
  dormitoriesByBuilding: [],
  requestsByStatus: []
})

const statusRows = computed(() => statistics.value.requestsByStatus || [])

const statusPercentage = (count) => {
  const total = statusRows.value.reduce((sum, row) => sum + Number(row.count || 0), 0)
  return total > 0 ? Math.round((Number(count || 0) / total) * 100) : 0
}

const fetchStatistics = async () => {
  loading.value = true
  try {
    const data = await getStatistics()
    statistics.value = data
  } catch (error) {
    console.error('获取统计数据失败:', error)
  } finally {
    loading.value = false
  }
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

onMounted(() => {
  fetchStatistics()
})
</script>

<style scoped>
.dashboard {
  padding: 20px;
}

.dashboard-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
}

.dashboard-title {
  font-size: 20px;
  font-weight: bold;
  color: #333;
}

.status-row {
  margin-bottom: 16px;
}

.status-label {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 6px;
}

.stat-card {
  margin-bottom: 20px;
}

.stat-content {
  display: flex;
  align-items: center;
  gap: 20px;
}

.stat-icon {
  width: 80px;
  height: 80px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
}

.stat-icon.building {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.stat-icon.dormitory {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
}

.stat-icon.student {
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
}

.stat-icon.request {
  background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 32px;
  font-weight: bold;
  color: #333;
}

.stat-label {
  font-size: 14px;
  color: #999;
  margin-top: 5px;
}
</style>