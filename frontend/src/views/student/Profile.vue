<template>
  <div class="profile">
    <el-card>
      <template #header>
        <span>个人信息</span>
      </template>
      <el-form :model="form" :rules="rules" ref="formRef" label-width="100px" style="max-width: 600px">
        <el-form-item label="学号">
          <el-input v-model="studentInfo.student_number" disabled />
        </el-form-item>
        <el-form-item label="姓名" prop="name">
          <el-input v-model="form.name" />
        </el-form-item>
        <el-form-item label="性别">
          <el-tag :type="studentInfo.gender === 'male' ? 'primary' : 'danger'">
            {{ studentInfo.gender === 'male' ? '男' : '女' }}
          </el-tag>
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
        <el-form-item label="宿舍">
          <el-input v-model="dormitoryInfo" disabled />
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
        <el-form-item>
          <el-button type="primary" @click="handleSubmit" :loading="loading">保存</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { getStudentProfile, updateStudentProfile } from '@/api/student'
import { ElMessage } from 'element-plus'

const formRef = ref(null)
const loading = ref(false)
const studentInfo = ref({})

const form = reactive({
  name: '',
  college: '',
  major: '',
  class_name: '',
  phone: '',
  email: '',
  id_card: ''
})

const rules = {
  name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  phone: [
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' }
  ],
  email: [
    { type: 'email', message: '请输入正确的邮箱地址', trigger: 'blur' }
  ]
}

const dormitoryInfo = computed(() => {
  if (studentInfo.value.dormitory) {
    return `${studentInfo.value.dormitory.room_number} - ${studentInfo.value.bed_number}号床`
  }
  return '未分配'
})

const fetchStudentInfo = async () => {
  loading.value = true
  try {
    studentInfo.value = await getStudentProfile()
    form.name = studentInfo.value.name || ''
    form.college = studentInfo.value.college || ''
    form.major = studentInfo.value.major || ''
    form.class_name = studentInfo.value.class_name || ''
    form.phone = studentInfo.value.phone || ''
    form.email = studentInfo.value.email || ''
    form.id_card = studentInfo.value.id_card || ''
  } catch (error) {
    console.error('获取学生信息失败:', error)
  } finally {
    loading.value = false
  }
}

const handleSubmit = async () => {
  await formRef.value.validate(async (valid) => {
    if (valid) {
      loading.value = true
      try {
        await updateStudentProfile(form)
        await fetchStudentInfo()
        ElMessage.success('更新成功')
      } catch (error) {
        console.error('更新失败:', error)
      } finally {
        loading.value = false
      }
    }
  })
}

onMounted(() => {
  fetchStudentInfo()
})
</script>

<style scoped>
.profile {
  padding: 20px;
}
</style>