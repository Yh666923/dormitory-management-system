import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '@/store/user'
import { ElMessage } from 'element-plus'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/Login.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('@/views/Register.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/admin',
    name: 'Admin',
    component: () => import('@/views/admin/AdminLayout.vue'),
    meta: { requiresAuth: true, role: 'admin' },
    children: [
      {
        path: '',
        redirect: '/admin/dashboard'
      },
      {
        path: 'dashboard',
        name: 'AdminDashboard',
        component: () => import('@/views/admin/Dashboard.vue')
      },
      {
        path: 'buildings',
        name: 'Buildings',
        component: () => import('@/views/admin/Buildings.vue')
      },
      {
        path: 'dormitories',
        name: 'Dormitories',
        component: () => import('@/views/admin/Dormitories.vue')
      },
      {
        path: 'students',
        name: 'Students',
        component: () => import('@/views/admin/Students.vue')
      },
      {
        path: 'users',
        name: 'Users',
        component: () => import('@/views/admin/Users.vue')
      },
      {
        path: 'logistics',
        name: 'Logistics',
        component: () => import('@/views/admin/Logistics.vue')
      },
      {
        path: 'life-services',
        name: 'LifeServices',
        component: () => import('@/views/admin/LifeServices.vue')
      },
      {
        path: 'service-requests',
        name: 'ServiceRequests',
        component: () => import('@/views/admin/ServiceRequests.vue')
      },
      {
        path: 'profile',
        name: 'AdminProfile',
        component: () => import('@/views/admin/Profile.vue')
      }
    ]
  },
  {
    path: '/student',
    name: 'Student',
    component: () => import('@/views/student/StudentLayout.vue'),
    meta: { requiresAuth: true, role: 'student' },
    children: [
      {
        path: '',
        redirect: '/student/dashboard'
      },
      {
        path: 'dashboard',
        name: 'StudentDashboard',
        component: () => import('@/views/student/Dashboard.vue')
      },
      {
        path: 'logistics',
        name: 'StudentLogistics',
        component: () => import('@/views/student/Logistics.vue')
      },
      {
        path: 'life-services',
        name: 'StudentLifeServices',
        component: () => import('@/views/student/LifeServices.vue')
      },
      {
        path: 'my-requests',
        name: 'MyRequests',
        component: () => import('@/views/student/MyRequests.vue')
      },
      {
        path: 'profile',
        name: 'StudentProfile',
        component: () => import('@/views/student/Profile.vue')
      }
    ]
  },
  {
    path: '/',
    redirect: '/login'
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, from, next) => {
  const userStore = useUserStore()
  const requiresAuth = to.matched.some(record => record.meta.requiresAuth)
  const requiredRole = to.meta.role

  if (requiresAuth && !userStore.isLoggedIn) {
    ElMessage.warning('请先登录')
    next('/login')
  } else if (requiredRole && userStore.user?.role !== requiredRole) {
    ElMessage.error('无权访问该页面')
    if (userStore.user?.role === 'admin') {
      next('/admin')
    } else if (userStore.user?.role === 'student') {
      next('/student')
    } else {
      next('/login')
    }
  } else if ((to.path === '/login' || to.path === '/register') && userStore.isLoggedIn) {
    if (userStore.isAdmin) {
      next('/admin')
    } else if (userStore.isStudent) {
      next('/student')
    } else {
      next()
    }
  } else {
    next()
  }
})

export default router