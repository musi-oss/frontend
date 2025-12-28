import { createRouter, createWebHistory } from 'vue-router'

// 路由守卫：检查登录状态
const requireAuth = (to, from, next) => {
  const token = localStorage.getItem('token')
  if (to.meta.requiresAuth && !token) {
    next('/login')
  } else {
    next()
  }
}

const routes = [
  // 重定向到登录页
  {
    path: '/',
    redirect: '/login'
  },
  
  // 公开页面（不需要登录）
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/LoginView.vue'),
    meta: { title: '登录' }
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('@/views/RegisterView.vue'),
    meta: { title: '注册' }
  },
  
  // 需要登录的页面
  {
    path: '/home',
    name: 'Home',
    component: () => import('@/views/HomeView.vue'),
    meta: { title: '首页', requiresAuth: true }
  },
  {
    path: '/books',
    name: 'BookList',
    component: () => import('@/views/BookListView.vue'),
    meta: { title: '图书列表', requiresAuth: true }
  },
  {
    path: '/books/:id',
    name: 'BookDetail',
    component: () => import('@/views/BookDetailView.vue'),
    meta: { title: '图书详情', requiresAuth: true }
  },
  {
    path: '/borrow',
    name: 'BorrowRecord',
    component: () => import('@/views/BorrowRecordView.vue'),
    meta: { title: '借阅记录', requiresAuth: true }
  },
  {
    path: '/recommend',
    name: 'Recommend',
    component: () => import('@/views/RecommendView.vue'),
    meta: { title: '智能推荐', requiresAuth: true }
  },
  {
    path: '/upload',
    name: 'UploadBook',
    component: () => import('@/views/UploadBookView.vue'),
    meta: { title: '上传图书', requiresAuth: true }
  },
  {
    path: '/community',
    name: 'Community',
    component: () => import('@/views/CommunityView.vue'),
    meta: { title: '学习社区', requiresAuth: true }
  },
  {
    path: '/blockchain',
    name: 'Blockchain',
    component: () => import('@/views/BlockchainView.vue'),
    meta: { title: '区块链系统', requiresAuth: true }
  },
  {
    path: '/user',
    name: 'UserCenter',
    component: () => import('@/views/UserCenterView.vue'),
    meta: { title: '个人中心', requiresAuth: true }
  },
  
  // 404页面
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('@/views/NotFoundView.vue'),
    meta: { title: '页面未找到' }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// 设置页面标题
router.beforeEach((to, from, next) => {
  if (to.meta.title) {
    document.title = to.meta.title + ' - 智能图书馆'
  }
  next()
})

// 路由守卫
router.beforeEach(requireAuth)

export default router