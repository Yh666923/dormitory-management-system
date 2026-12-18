<template>
  <div class="students">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>学生管理</span>
          <div>
            <el-button @click="handleExport">导出 CSV</el-button>
            <el-button type="primary" @click="handleAdd">添加学生</el-button>
          </div>
        </div>
      </template>
      <div class="search-bar">
        <el-input v-model="searchKeyword" placeholder="搜索姓名或学号" style="width: 200px; margin-right: 10px" @keyup.enter="fetchStudents" />
        <el-select v-model="statusFilter" placeholder="选择状态" style="width: 120px; margin-right: 10px" @change="fetchStudents">
          <el-option label="全部" :value="null" />
          <el-option label="在校" value="active" />
          <el-option label="毕业" value="graduated" />
          <el-option label="休学" value="suspended" />
        </el-select>
        <el-button type="primary" @click="fetchStudents">搜索</el-button>
      </div>
      <el-table :data="students" v-loading="loading" style="width: 100%; margin-top: 20px" :row-class-name="tableRowClassName">
        <el-table-column type="index" label="序号" width="80" :index="indexMethod" />
        <el-table-column prop="student_number" label="学号" />
        <el-table-column prop="name" label="姓名" />
        <el-table-column prop="gender" label="性别">
          <template #default="{ row }">
            <el-tag :type="row.gender === 'male' ? 'primary' : 'danger'">
              {{ row.gender === 'male' ? '男' : '女' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="college" label="学院" />
        <el-table-column prop="major" label="专业" />
        <el-table-column prop="dormitory.room_number" label="宿舍" />
        <el-table-column prop="bed_number" label="床位" />
        <el-table-column prop="user.phone" label="手机号" />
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
      <el-pagination
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :total="total"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        style="margin-top: 20px; justify-content: flex-end"
        @size-change="fetchStudents"
        @current-change="fetchStudents"
      />
    </el-card>

    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="600px">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="100px">
        <el-form-item label="用户名" prop="username">
          <el-input v-model="form.username" />
        </el-form-item>
        <el-form-item label="密码" prop="password" v-if="!form.id">
          <el-input v-model="form.password" type="password" />
        </el-form-item>
        <el-form-item label="学号" prop="student_number">
          <el-input v-model="form.student_number" />
        </el-form-item>
        <el-form-item label="姓名" prop="name">
          <el-input v-model="form.name" />
        </el-form-item>
        <el-form-item label="性别" prop="gender">
          <el-select v-model="form.gender" style="width: 100%">
            <el-option label="男" value="male" />
            <el-option label="女" value="female" />
          </el-select>
        </el-form-item>
        <el-form-item label="学院" prop="college">
          <el-input v-model="form.college" />
        </el-form-item>
        <el-form-item label="专业" prop="major">
          <el-input v-model="form.major" />
        </el-form-item>
        <el-form-item label="班级" prop="class_name">
          <el-input v-model="form.class_name" />
        </el-form-item>
        <el-form-item label="宿舍" prop="dormitory_id">
          <el-select v-model="form.dormitory_id" style="width: 100%">
            <el-option label="未分配" :value="null" />
            <el-option v-for="dorm in dormitories" :key="dorm.id" :label="dorm.room_number" :value="dorm.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="床位" prop="bed_number">
          <el-input-number v-model="form.bed_number" :min="1" :max="4" />
        </el-form-item>
        <el-form-item label="手机号" prop="phone">
          <el-input v-model="form.phone" />
        </el-form-item>
        <el-form-item label="邮箱" prop="email">
          <el-input v-model="form.email" />
        </el-form-item>
        <el-form-item label="身份证号" prop="id_card">
          <el-input v-model="form.id_card" />
        </el-form-item>
        <el-form-item label="入学日期" prop="enrollment_date">
          <el-date-picker v-model="form.enrollment_date" type="date" style="width: 100%" />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-select v-model="form.status" style="width: 100%">
            <el-option label="在校" value="active" />
            <el-option label="毕业" value="graduated" />
            <el-option label="休学" value="suspended" />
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
import { getStudents, createStudent, updateStudent, deleteStudent } from '@/api/admin'
import { getDormitories } from '@/api/admin'
import { ElMessage, ElMessageBox } from 'element-plus'
import { exportCsv } from '@/utils/exportCsv'

const loading = ref(false)
const submitLoading = ref(false)
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formRef = ref(null)
const students = ref([])
const dormitories = ref([])
const total = ref(0)
const currentPage = ref(1)
const pageSize = ref(10)
const searchKeyword = ref('')
const statusFilter = ref(null)

const handleExport = () => {
  exportCsv('students.csv', [
    { label: '学号', value: row => row.student_number },
    { label: '姓名', value: row => row.name },
    { label: '性别', value: row => row.gender === 'male' ? '男' : '女' },
    { label: '学院', value: row => row.college },
    { label: '专业', value: row => row.major },
    { label: '宿舍', value: row => row.dormitory?.room_number },
    { label: '床位', value: row => row.bed_number },
    { label: '手机号', value: row => row.user?.phone },
    { label: '状态', value: row => getStatusText(row.status) }
  ], students.value)
  ElMessage.success('导出成功')
}

const form = reactive({
  id: null,
  username: '',
  password: '',
  student_number: '',
  name: '',
  gender: 'male',
  college: '',
  major: '',
  class_name: '',
  dormitory_id: null,
  bed_number: 1,
  phone: '',
  email: '',
  id_card: '',
  enrollment_date: null,
  status: 'active'
})

const rules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
  student_number: [{ required: true, message: '请输入学号', trigger: 'blur' }],
  name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  gender: [{ required: true, message: '请选择性别', trigger: 'change' }]
}

const getStatusType = (status) => {
  const types = {
    active: 'success',
    graduated: 'info',
    suspended: 'warning'
  }
  return types[status] || 'info'
}

const getStatusText = (status) => {
  const texts = {
    active: '在校',
    graduated: '毕业',
    suspended: '休学'
  }
  return texts[status] || status
}

const indexMethod = (index) => {
  return (currentPage.value - 1) * pageSize.value + index + 1
}

const fetchStudents = async () => {
  loading.value = true
  try {
    const params = {
      page: currentPage.value,
      pageSize: pageSize.value,
      keyword: searchKeyword.value,
      status: statusFilter.value
    }
    const data = await getStudents(params)
    students.value = data.data
    total.value = data.total
  } catch (error) {
    console.error('获取学生列表失败:', error)
  } finally {
    loading.value = false
  }
}

const fetchDormitoriesList = async () => {
  try {
    dormitories.value = await getDormitories()
  } catch (error) {
    console.error('获取宿舍列表失败:', error)
  }
}

const handleAdd = () => {
  dialogTitle.value = '添加学生'
  Object.assign(form, {
    id: null,
    username: '',
    password: '',
    student_number: '',
    name: '',
    gender: 'male',
    college: '',
    major: '',
    class_name: '',
    dormitory_id: null,
    bed_number: 1,
    phone: '',
    email: '',
    id_card: '',
    enrollment_date: null,
    status: 'active'
  })
  dialogVisible.value = true
}

const handleEdit = (row) => {
  dialogTitle.value = '编辑学生'
  Object.assign(form, row)
  dialogVisible.value = true
}

const handleSubmit = async () => {
  await formRef.value.validate(async (valid) => {
    if (valid) {
      submitLoading.value = true
      try {
        if (form.id) {
          await updateStudent(form.id, form)
          ElMessage.success('更新成功')
        } else {
          await createStudent(form)
          ElMessage.success('创建成功')
        }
        dialogVisible.value = false
        fetchStudents()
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
    await ElMessageBox.confirm('确定要删除该学生吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await deleteStudent(row.id)
    ElMessage.success('删除成功')
    fetchStudents()
  } catch (error) {
    console.log('取消删除')
  }
}

onMounted(() => {
  fetchDormitoriesList()
  fetchStudents()
})
</script>

<style scoped>
.students {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.search-bar {
  display: flex;
  align-items: center;
}
</style>
