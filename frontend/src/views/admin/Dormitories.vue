<template>
  <div class="dormitories">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>宿舍管理</span>
          <div>
            <el-select v-model="filters.building_id" placeholder="选择楼宇" style="width: 150px; margin-right: 10px" @change="fetchDormitories">
              <el-option label="全部" :value="null" />
              <el-option v-for="building in buildings" :key="building.id" :label="building.name" :value="building.id" />
            </el-select>
            <el-button type="primary" @click="handleAdd">添加宿舍</el-button>
          </div>
        </div>
      </template>
      <el-table :data="dormitories" v-loading="loading" style="width: 100%">
        <el-table-column type="index" label="序号" width="80" />
        <el-table-column prop="building.name" label="所属楼宇" />
        <el-table-column prop="room_number" label="房间号" />
        <el-table-column prop="floor" label="楼层" />
        <el-table-column prop="capacity" label="容量" />
        <el-table-column prop="occupied" label="已住" />
        <el-table-column prop="type" label="类型">
          <template #default="{ row }">
            <el-tag :type="row.type === 'male' ? 'primary' : 'danger'">
              {{ row.type === 'male' ? '男生' : '女生' }}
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
        <el-form-item label="所属楼宇" prop="building_id">
          <el-select v-model="form.building_id" style="width: 100%">
            <el-option v-for="building in buildings" :key="building.id" :label="building.name" :value="building.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="房间号" prop="room_number">
          <el-input v-model="form.room_number" />
        </el-form-item>
        <el-form-item label="楼层" prop="floor">
          <el-input-number v-model="form.floor" :min="1" />
        </el-form-item>
        <el-form-item label="容量" prop="capacity">
          <el-input-number v-model="form.capacity" :min="1" />
        </el-form-item>
        <el-form-item label="类型" prop="type">
          <el-select v-model="form.type" style="width: 100%">
            <el-option label="男生宿舍" value="male" />
            <el-option label="女生宿舍" value="female" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-select v-model="form.status" style="width: 100%">
            <el-option label="可用" value="available" />
            <el-option label="已满" value="full" />
            <el-option label="维护中" value="maintenance" />
          </el-select>
        </el-form-item>
        <el-form-item label="设施" prop="facilities">
          <el-input v-model="form.facilities" type="textarea" />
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
import { getBuildings } from '@/api/admin'
import { getDormitories, createDormitory, updateDormitory, deleteDormitory } from '@/api/admin'
import { ElMessage, ElMessageBox } from 'element-plus'

const loading = ref(false)
const submitLoading = ref(false)
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formRef = ref(null)
const dormitories = ref([])
const buildings = ref([])

const filters = reactive({
  building_id: null
})

const form = reactive({
  id: null,
  building_id: null,
  room_number: '',
  floor: 1,
  capacity: 4,
  occupied: 0,
  type: 'male',
  status: 'available',
  facilities: ''
})

const rules = {
  building_id: [{ required: true, message: '请选择楼宇', trigger: 'change' }],
  room_number: [{ required: true, message: '请输入房间号', trigger: 'blur' }],
  floor: [{ required: true, message: '请输入楼层', trigger: 'blur' }],
  capacity: [{ required: true, message: '请输入容量', trigger: 'blur' }],
  type: [{ required: true, message: '请选择类型', trigger: 'change' }]
}

const getStatusType = (status) => {
  const types = {
    available: 'success',
    full: 'warning',
    maintenance: 'danger'
  }
  return types[status] || 'info'
}

const getStatusText = (status) => {
  const texts = {
    available: '可用',
    full: '已满',
    maintenance: '维护中'
  }
  return texts[status] || status
}

const fetchDormitories = async () => {
  loading.value = true
  try {
    dormitories.value = await getDormitories(filters)
  } catch (error) {
    console.error('获取宿舍列表失败:', error)
  } finally {
    loading.value = false
  }
}

const fetchBuildingsList = async () => {
  try {
    buildings.value = await getBuildings()
  } catch (error) {
    console.error('获取楼宇列表失败:', error)
  }
}

const handleAdd = () => {
  dialogTitle.value = '添加宿舍'
  Object.assign(form, {
    id: null,
    building_id: null,
    room_number: '',
    floor: 1,
    capacity: 4,
    occupied: 0,
    type: 'male',
    status: 'available',
    facilities: ''
  })
  dialogVisible.value = true
}

const handleEdit = (row) => {
  dialogTitle.value = '编辑宿舍'
  Object.assign(form, row)
  dialogVisible.value = true
}

const handleSubmit = async () => {
  await formRef.value.validate(async (valid) => {
    if (valid) {
      submitLoading.value = true
      try {
        if (form.id) {
          await updateDormitory(form.id, form)
          ElMessage.success('更新成功')
        } else {
          await createDormitory(form)
          ElMessage.success('创建成功')
        }
        dialogVisible.value = false
        fetchDormitories()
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
    await ElMessageBox.confirm('确定要删除该宿舍吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await deleteDormitory(row.id)
    ElMessage.success('删除成功')
    fetchDormitories()
  } catch (error) {
    console.log('取消删除')
  }
}

onMounted(() => {
  fetchBuildingsList()
  fetchDormitories()
})
</script>

<style scoped>
.dormitories {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>