<template>
  <div class="life-services">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>生活服务</span>
          <el-button type="primary" @click="handleApply">申请服务</el-button>
        </div>
      </template>
      <el-table :data="services" v-loading="loading" style="width: 100%">
        <el-table-column prop="name" label="服务名称" />
        <el-table-column prop="type" label="类型">
          <template #default="{ row }">
            <el-tag :type="getTypeColor(row.type)">{{ getTypeText(row.type) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="description" label="描述" />
        <el-table-column prop="location" label="位置" />
        <el-table-column prop="contact" label="联系人" />
        <el-table-column prop="phone" label="联系电话" />
        <el-table-column prop="available_hours" label="服务时间" />
      </el-table>
    </el-card>

    <el-dialog v-model="dialogVisible" title="申请生活服务" width="500px">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="100px">
        <el-form-item label="服务类型" prop="service_id">
          <el-select v-model="form.service_id" style="width: 100%">
            <el-option v-for="service in services" :key="service.id" :label="service.name" :value="service.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="标题" prop="title">
          <el-input v-model="form.title" />
        </el-form-item>
        <el-form-item label="描述" prop="description">
          <el-input v-model="form.description" type="textarea" :rows="4" />
        </el-form-item>
        <el-form-item label="优先级" prop="priority">
          <el-select v-model="form.priority" style="width: 100%">
            <el-option label="低" value="low" />
            <el-option label="中" value="medium" />
            <el-option label="高" value="high" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitLoading">提交</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted, reactive } from 'vue'
import { getLifeServices as fetchLifeServices } from '@/api/student'
import { createServiceRequest } from '@/api/student'
import { ElMessage } from 'element-plus'

const loading = ref(false)
const submitLoading = ref(false)
const dialogVisible = ref(false)
const formRef = ref(null)
const services = ref([])

const form = reactive({
  service_type: 'life',
  service_id: null,
  title: '',
  description: '',
  priority: 'medium'
})

const rules = {
  service_id: [{ required: true, message: '请选择服务类型', trigger: 'change' }],
  title: [{ required: true, message: '请输入标题', trigger: 'blur' }],
  description: [{ required: true, message: '请输入描述', trigger: 'blur' }]
}

const getTypeColor = (type) => {
  const colors = {
    canteen: 'danger',
    library: 'primary',
    sports: 'success',
    medical: 'warning',
    other: 'info'
  }
  return colors[type] || 'info'
}

const getTypeText = (type) => {
  const texts = {
    canteen: '食堂',
    library: '图书馆',
    sports: '体育设施',
    medical: '医疗',
    other: '其他'
  }
  return texts[type] || type
}

const fetchServices = async () => {
  loading.value = true
  try {
    services.value = await fetchLifeServices()
  } catch (error) {
    console.error('获取生活服务列表失败:', error)
  } finally {
    loading.value = false
  }
}

const handleApply = () => {
  Object.assign(form, {
    service_type: 'life',
    service_id: null,
    title: '',
    description: '',
    priority: 'medium'
  })
  dialogVisible.value = true
}

const handleSubmit = async () => {
  formRef.value.validate(async (valid) => {
    if (valid) {
      submitLoading.value = true
      try {
        await createServiceRequest(form)
        ElMessage.success('申请成功')
        dialogVisible.value = false
      } catch (error) {
        console.error('申请失败:', error)
        ElMessage.error(error.message || '创建服务请求失败')
      } finally {
        submitLoading.value = false
      }
    }
  })
}

onMounted(() => {
  fetchServices()
})
</script>

<style scoped>
.life-services {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>