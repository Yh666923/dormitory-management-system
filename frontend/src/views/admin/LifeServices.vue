<template>
  <div class="life-services">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>生活服务管理</span>
          <el-button type="primary" @click="handleAdd">添加服务</el-button>
        </div>
      </template>
      <el-table :data="services" v-loading="loading" style="width: 100%">
        <el-table-column type="index" label="序号" width="80" />
        <el-table-column prop="name" label="服务名称" />
        <el-table-column prop="type" label="类型">
          <template #default="{ row }">
            <el-tag :type="getTypeColor(row.type)">{{ getTypeText(row.type) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="location" label="位置" />
        <el-table-column prop="contact" label="联系人" />
        <el-table-column prop="phone" label="联系电话" />
        <el-table-column prop="available_hours" label="服务时间" />
        <el-table-column prop="status" label="状态">
          <template #default="{ row }">
            <el-tag :type="row.status === 'active' ? 'success' : 'info'">
              {{ row.status === 'active' ? '启用' : '停用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200">
          <template #default="{ row }">
            <el-button type="primary" size="small" @click="handleEdit(row)">编辑</el-button>
            <el-button type="danger" size="small" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="500px">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="100px">
        <el-form-item label="服务名称" prop="name">
          <el-input v-model="form.name" />
        </el-form-item>
        <el-form-item label="服务类型" prop="type">
          <el-select v-model="form.type" style="width: 100%">
            <el-option label="食堂" value="canteen" />
            <el-option label="图书馆" value="library" />
            <el-option label="体育设施" value="sports" />
            <el-option label="医疗" value="medical" />
            <el-option label="其他" value="other" />
          </el-select>
        </el-form-item>
        <el-form-item label="描述" prop="description">
          <el-input v-model="form.description" type="textarea" />
        </el-form-item>
        <el-form-item label="位置" prop="location">
          <el-input v-model="form.location" />
        </el-form-item>
        <el-form-item label="联系人" prop="contact">
          <el-input v-model="form.contact" />
        </el-form-item>
        <el-form-item label="联系电话" prop="phone">
          <el-input v-model="form.phone" />
        </el-form-item>
        <el-form-item label="服务时间" prop="available_hours">
          <el-input v-model="form.available_hours" placeholder="例如：8:00-22:00" />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-select v-model="form.status" style="width: 100%">
            <el-option label="启用" value="active" />
            <el-option label="停用" value="inactive" />
          </el-select>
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
import { getLifeServices, createLifeService, updateLifeService, deleteLifeService } from '@/api/admin'
import { ElMessage, ElMessageBox } from 'element-plus'

const loading = ref(false)
const submitLoading = ref(false)
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formRef = ref(null)
const services = ref([])

const form = reactive({
  id: null,
  name: '',
  type: 'canteen',
  description: '',
  location: '',
  contact: '',
  phone: '',
  available_hours: '',
  status: 'active'
})

const rules = {
  name: [{ required: true, message: '请输入服务名称', trigger: 'blur' }],
  type: [{ required: true, message: '请选择服务类型', trigger: 'change' }]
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
    services.value = await getLifeServices()
  } catch (error) {
    console.error('获取生活服务列表失败:', error)
  } finally {
    loading.value = false
  }
}

const handleAdd = () => {
  dialogTitle.value = '添加生活服务'
  Object.assign(form, {
    id: null,
    name: '',
    type: 'canteen',
    description: '',
    location: '',
    contact: '',
    phone: '',
    available_hours: '',
    status: 'active'
  })
  dialogVisible.value = true
}

const handleEdit = (row) => {
  dialogTitle.value = '编辑生活服务'
  Object.assign(form, row)
  dialogVisible.value = true
}

const handleSubmit = async () => {
  await formRef.value.validate(async (valid) => {
    if (valid) {
      submitLoading.value = true
      try {
        if (form.id) {
          await updateLifeService(form.id, form)
          ElMessage.success('更新成功')
        } else {
          await createLifeService(form)
          ElMessage.success('创建成功')
        }
        dialogVisible.value = false
        fetchServices()
      } catch (error) {
        console.error('提交失败:', error)
      } finally {
        submitLoading.value = false
      }
    }
  })
}

const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm('确定要删除该服务吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await deleteLifeService(row.id)
    ElMessage.success('删除成功')
    fetchServices()
  } catch (error) {
    console.log('取消删除')
  }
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
