<template>
  <div class="buildings">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>楼宇管理</span>
          <el-button type="primary" @click="handleAdd">添加楼宇</el-button>
        </div>
      </template>
      <el-table :data="buildings" v-loading="loading" style="width: 100%">
        <el-table-column type="index" label="序号" width="80" />
        <el-table-column prop="name" label="楼宇名称" />
        <el-table-column prop="code" label="楼宇编号" />
        <el-table-column prop="floors" label="楼层数" />
        <el-table-column prop="total_rooms" label="房间总数" />
        <el-table-column prop="manager" label="管理员" />
        <el-table-column prop="phone" label="联系电话" />
        <el-table-column prop="status" label="状态">
          <template #default="{ row }">
            <el-tag :type="row.status === 'active' ? 'success' : 'warning'">
              {{ row.status === 'active' ? '正常' : '维护中' }}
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
        <el-form-item label="楼宇名称" prop="name">
          <el-input v-model="form.name" />
        </el-form-item>
        <el-form-item label="楼宇编号" prop="code">
          <el-input v-model="form.code" />
        </el-form-item>
        <el-form-item label="楼层数" prop="floors">
          <el-input-number v-model="form.floors" :min="1" />
        </el-form-item>
        <el-form-item label="每层房间数" prop="rooms_per_floor">
          <el-input-number v-model="form.rooms_per_floor" :min="1" />
        </el-form-item>
        <el-form-item label="管理员" prop="manager">
          <el-input v-model="form.manager" />
        </el-form-item>
        <el-form-item label="联系电话" prop="phone">
          <el-input v-model="form.phone" />
        </el-form-item>
        <el-form-item label="地址" prop="address">
          <el-input v-model="form.address" type="textarea" />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-select v-model="form.status" style="width: 100%">
            <el-option label="正常" value="active" />
            <el-option label="维护中" value="maintenance" />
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
import { getBuildings, createBuilding, updateBuilding, deleteBuilding } from '@/api/admin'
import { ElMessage, ElMessageBox } from 'element-plus'

const loading = ref(false)
const submitLoading = ref(false)
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formRef = ref(null)
const buildings = ref([])

const form = reactive({
  id: null,
  name: '',
  code: '',
  floors: 1,
  rooms_per_floor: 1,
  total_rooms: 1,
  manager: '',
  phone: '',
  address: '',
  status: 'active'
})

const rules = {
  name: [{ required: true, message: '请输入楼宇名称', trigger: 'blur' }],
  code: [{ required: true, message: '请输入楼宇编号', trigger: 'blur' }],
  floors: [{ required: true, message: '请输入楼层数', trigger: 'blur' }],
  rooms_per_floor: [{ required: true, message: '请输入每层房间数', trigger: 'blur' }]
}

const fetchBuildings = async () => {
  loading.value = true
  try {
    buildings.value = await getBuildings()
  } catch (error) {
    console.error('获取楼宇列表失败:', error)
  } finally {
    loading.value = false
  }
}

const handleAdd = () => {
  dialogTitle.value = '添加楼宇'
  Object.assign(form, {
    id: null,
    name: '',
    code: '',
    floors: 1,
    rooms_per_floor: 1,
    total_rooms: 1,
    manager: '',
    phone: '',
    address: '',
    status: 'active'
  })
  dialogVisible.value = true
}

const handleEdit = (row) => {
  dialogTitle.value = '编辑楼宇'
  Object.assign(form, row)
  dialogVisible.value = true
}

const handleSubmit = async () => {
  await formRef.value.validate(async (valid) => {
    if (valid) {
      submitLoading.value = true
      try {
        form.total_rooms = form.floors * form.rooms_per_floor
        if (form.id) {
          await updateBuilding(form.id, form)
          ElMessage.success('更新成功')
        } else {
          await createBuilding(form)
          ElMessage.success('创建成功')
        }
        dialogVisible.value = false
        fetchBuildings()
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
    await ElMessageBox.confirm('确定要删除该楼宇吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await deleteBuilding(row.id)
    ElMessage.success('删除成功')
    fetchBuildings()
  } catch (error) {
    console.log('取消删除')
  }
}

onMounted(() => {
  fetchBuildings()
})
</script>

<style scoped>
.buildings {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>