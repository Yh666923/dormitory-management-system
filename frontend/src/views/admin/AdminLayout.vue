<template>
  <el-container class="admin-layout">
    <el-aside :width="isMobile ? '64px' : '200px'">
      <div class="logo">
        <h3>宿舍管理系统</h3>
      </div>
      <el-menu
        :default-active="activeMenu"
        router
        :collapse="isMobile"
        background-color="#304156"
        text-color="#bfcbd9"
        active-text-color="#409eff"
      >
        <el-menu-item index="/admin/dashboard">
          <el-icon><DataAnalysis /></el-icon>
          <span>统计中心</span>
        </el-menu-item>
        <el-menu-item index="/admin/buildings">
          <el-icon><OfficeBuilding /></el-icon>
          <span>楼宇管理</span>
        </el-menu-item>
        <el-menu-item index="/admin/dormitories">
          <el-icon><House /></el-icon>
          <span>宿舍管理</span>
        </el-menu-item>
        <el-menu-item index="/admin/students">
          <el-icon><User /></el-icon>
          <span>学生管理</span>
        </el-menu-item>
        <el-menu-item index="/admin/users">
          <el-icon><UserFilled /></el-icon>
          <span>用户权限管理</span>
        </el-menu-item>
        <el-menu-item index="/admin/logistics">
          <el-icon><Tools /></el-icon>
          <span>后勤服务</span>
        </el-menu-item>
        <el-menu-item index="/admin/life-services">
          <el-icon><Service /></el-icon>
          <span>生活服务</span>
        </el-menu-item>
        <el-menu-item index="/admin/service-requests">
          <el-icon><Document /></el-icon>
          <span>服务请求</span>
        </el-menu-item>
        <el-menu-item index="/admin/profile">
          <el-icon><User /></el-icon>
          <span>个人中心</span>
        </el-menu-item>
      </el-menu>
    </el-aside>
    <el-container>
      <el-header>
        <div class="header-content">
          <span class="title">管理员后台</span>
          <div class="user-info">
            <span>{{ userStore.user?.name }}</span>
            <el-button type="primary" size="small" @click="handleLogout">退出登录</el-button>
          </div>
        </div>
      </el-header>
      <el-main>
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import { computed, ref, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useUserStore } from '@/store/user'
import { ElMessage, ElMessageBox } from 'element-plus'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

const activeMenu = computed(() => route.path)
const isMobile = ref(window.innerWidth < 768)

const updateMobile = () => {
  isMobile.value = window.innerWidth < 768
}

onMounted(() => window.addEventListener('resize', updateMobile))
onUnmounted(() => window.removeEventListener('resize', updateMobile))

const handleLogout = async () => {
  try {
    await ElMessageBox.confirm('确定要退出登录吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    userStore.logout()
    ElMessage.success('退出成功')
    router.push('/login')
  } catch (error) {
    console.log('取消退出')
  }
}
</script>

<style scoped>
.admin-layout {
  height: 100vh;
}

.el-aside {
  background-color: #304156;
  overflow-x: hidden;
}

.logo {
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #2b3a4a;
}

.logo h3 {
  color: #fff;
  margin: 0;
  font-size: 18px;
}

.el-header {
  background-color: #fff;
  border-bottom: 1px solid #e6e6e6;
  display: flex;
  align-items: center;
  padding: 0 20px;
}

.header-content {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.title {
  font-size: 20px;
  font-weight: bold;
  color: #333;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 15px;
}

.el-main {
  background-color: #f0f2f5;
  padding: 20px;
}

@media (max-width: 767px) {
  .logo h3 {
    display: none;
  }

  .title {
    font-size: 16px;
  }

  .user-info > span {
    display: none;
  }

  .el-main {
    padding: 10px;
  }

  .el-header {
    padding: 0 10px;
  }
}
</style>