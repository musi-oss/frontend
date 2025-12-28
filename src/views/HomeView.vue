<template>
  <div class="home-container">
    <!-- 侧边栏 -->
    <div class="sidebar">
      <div class="logo">
        <h2>📚 智能图书馆</h2>
      </div>
      
      <div class="menu">
        <div 
          class="menu-item" 
          :class="{ active: activeMenu === 'home' }"
          @click="goToHome"
        >
          <span class="icon">🏠</span>
          <span>首页</span>
        </div>
        
        <div 
          class="menu-item" 
          :class="{ active: activeMenu === 'books' }"
          @click="goToBooks"
        >
          <span class="icon">📖</span>
          <span>图书列表</span>
        </div>
        
        <div 
          class="menu-item" 
          :class="{ active: activeMenu === 'borrow' }"
          @click="goToBorrow"
        >
          <span class="icon">📝</span>
          <span>借阅记录</span>
        </div>
        
        <div 
          class="menu-item" 
          :class="{ active: activeMenu === 'recommend' }"
          @click="goToRecommend"
        >
          <span class="icon">⭐</span>
          <span>智能推荐</span>
        </div>
        
        <div 
          class="menu-item" 
          :class="{ active: activeMenu === 'upload' }"
          @click="goToUpload"
        >
          <span class="icon">⬆️</span>
          <span>上传图书</span>
        </div>
        
        <div 
          class="menu-item" 
          :class="{ active: activeMenu === 'community' }"
          @click="goToCommunity"
        >
          <span class="icon">🏆</span>
          <span>学习社区</span>
        </div>
        
        <div 
          class="menu-item" 
          :class="{ active: activeMenu === 'user' }"
          @click="goToUser"
        >
          <span class="icon">👤</span>
          <span>个人中心</span>
        </div>
      </div>
      
      <div class="user-info">
        <div class="avatar">
          <span>{{ userInfo.name?.charAt(0) || 'U' }}</span>
        </div>
        <div class="user-name">{{ userInfo.name || '用户' }}</div>
        <button class="logout-btn" @click="logout">退出</button>
      </div>
    </div>
    
    <!-- 主内容区 -->
    <div class="main-content">
      <!-- 顶部导航 -->
      <div class="top-nav">
        <div class="nav-title">
          <h1>{{ pageTitle }}</h1>
        </div>
        <div class="nav-right">
          <div class="search-box">
            <input v-model="searchText" placeholder="搜索图书..." />
            <button>🔍</button>
          </div>
        </div>
      </div>
      
      <!-- 页面内容 -->
      <div class="content">
        <div class="welcome-card">
          <h2>欢迎回来，{{ userInfo.name || '同学' }}！</h2>
          <p>今日推荐：基于你的借阅记录，我们为你推荐了3本图书</p >
          
          <div class="stats">
            <div class="stat-item">
              <div class="stat-number">5</div>
              <div class="stat-label">在借图书</div>
            </div>
            <div class="stat-item">
              <div class="stat-number">12</div>
              <div class="stat-label">累计借阅</div>
            </div>
            <div class="stat-item">
              <div class="stat-number">3</div>
              <div class="stat-label">待还图书</div>
            </div>
            <div class="stat-item">
              <div class="stat-number">150</div>
              <div class="stat-label">积分</div>
            </div>
          </div>
        </div>
        
        <div class="quick-actions">
          <h3>快捷操作</h3>
          <div class="action-buttons">
            <button class="action-btn" @click="goToBooks">
              <span class="action-icon">📚</span>
              <span>浏览图书</span>
            </button>
            <button class="action-btn" @click="goToUpload">
              <span class="action-icon">⬆️</span>
              <span>上传图书</span>
            </button>
            <button class="action-btn" @click="goToBorrow">
              <span class="action-icon">📝</span>
              <span>我的借阅</span>
            </button>
            <button class="action-btn" @click="goToCommunity">
              <span class="action-icon">🏆</span>
              <span>学习社区</span>
            </button>
          </div>
        </div>
        
        <div class="recent-books">
          <h3>最近浏览</h3>
          <div class="books-grid">
            <div class="book-card" v-for="book in recentBooks" :key="book.id">
              <div class="book-cover">
                <span>📖</span>
              </div>
              <h4>{{ book.title }}</h4>
              <p class="book-author">{{ book.author }}</p >
              <button class="borrow-btn" @click="borrowBook(book.id)">再次借阅</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      activeMenu: 'home',
      pageTitle: '首页',
      searchText: '',
      userInfo: {},
      recentBooks: [
        { id: 1, title: 'Vue.js 3设计与实现', author: '霍春阳' },
        { id: 2, title: 'Spring Boot实战', author: '王松' },
        { id: 3, title: '算法导论', author: 'Thomas H. Cormen' },
        { id: 4, title: '数据库系统概念', author: 'Abraham Silberschatz' }
      ]
    }
  },
  created() {
    // 从本地存储获取用户信息
    const userStr = localStorage.getItem('user')
    if (userStr) {
      this.userInfo = JSON.parse(userStr)
    }
  },
  methods: {
    goToHome() {
      this.activeMenu = 'home'
      this.pageTitle = '首页'
    },
    goToBooks() {
      this.activeMenu = 'books'
      this.pageTitle = '图书列表'
      this.$router.push('/books')
    },
    goToBorrow() {
      this.activeMenu = 'borrow'
      this.pageTitle = '借阅记录'
      this.$router.push('/borrow')
    },
    goToRecommend() {
      this.activeMenu = 'recommend'
      this.pageTitle = '智能推荐'
      this.$router.push('/recommend')
    },
    goToUpload() {
      this.activeMenu = 'upload'
      this.pageTitle = '上传图书'
      this.$router.push('/upload')
    },
    goToCommunity() {
      this.activeMenu = 'community'
      this.pageTitle = '学习社区'
      this.$router.push('/community')
    },
    goToUser() {
      this.activeMenu = 'user'
      this.pageTitle = '个人中心'
      this.$router.push('/user')
    },
    borrowBook(id) {
      alert(`借阅图书ID: ${id}`)
    },
    logout() {
      if (confirm('确定要退出登录吗？')) {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        this.$router.push('/login')
      }
    }
  }
}
</script>

<style scoped>
.home-container {
  display: flex;
  height: 100vh;
  overflow: hidden;
}

/* 侧边栏样式 */
.sidebar {
  width: 250px;
  background: #001529;
  color: white;
  display: flex;
  flex-direction: column;
}

.logo {
  padding: 20px;
  text-align: center;
  border-bottom: 1px solid #00284d;
}

.logo h2 {
  margin: 0;
  font-size: 20px;
}

.menu {
  flex: 1;
  padding: 20px 0;
}

.menu-item {
  padding: 15px 25px;
  display: flex;
  align-items: center;
  cursor: pointer;
  transition: background 0.3s;
}

.menu-item:hover {
  background: rgba(255, 255, 255, 0.1);
}

.menu-item.active {
  background: #1890ff;
}

.icon {
  margin-right: 10px;
  font-size: 18px;
}

.user-info {
  padding: 20px;
  border-top: 1px solid #00284d;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.avatar {
  width: 50px;
  height: 50px;
  background: #1890ff;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  font-weight: bold;
  margin-bottom: 10px;
}

.user-name {
  margin-bottom: 10px;
}

.logout-btn {
  padding: 5px 15px;
  background: transparent;
  border: 1px solid rgba(255, 255, 255, 0.3);
  color: white;
  border-radius: 4px;
  cursor: pointer;
}

.logout-btn:hover {
  background: rgba(255, 255, 255, 0.1);
}

/* 主内容区样式 */
.main-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.top-nav {
  height: 60px;
  background: white;
  border-bottom: 1px solid #e8e8e8;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
}

.nav-title h1 {
  margin: 0;
  font-size: 18px;
}

.search-box {
  display: flex;
}

.search-box input {
  padding: 8px 12px;
  border: 1px solid #d9d9d9;
  border-right: none;
  border-radius: 4px 0 0 4px;
  width: 200px;
}

.search-box button {
  padding: 8px 15px;
  background: #1890ff;
  color: white;
  border: none;
  border-radius: 0 4px 4px 0;
  cursor: pointer;
}

/* 内容区域 */
.content {
  flex: 1;
  padding: 20px;
  overflow-y: auto;
  background: #f0f2f5;
}

.welcome-card {
  background: white;
  border-radius: 8px;
  padding: 25px;
  margin-bottom: 20px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.stats {
  display: flex;
  gap: 30px;
  margin-top: 20px;
}

.stat-item {
  text-align: center;
}

.stat-number {
  font-size: 28px;
  font-weight: bold;
  color: #1890ff;
}

.stat-label {
  font-size: 14px;
  color: #666;
  margin-top: 5px;
}

.quick-actions {
  background: white;
  border-radius: 8px;
  padding: 25px;
  margin-bottom: 20px;
}

.action-buttons {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 15px;
  margin-top: 15px;
}

.action-btn {
  padding: 15px;
  background: #fafafa;
  border: 1px solid #e8e8e8;
  border-radius: 8px;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  transition: all 0.3s;
}

.action-btn:hover {
  background: #1890ff;
  color: white;
  border-color: #1890ff;
}

.action-icon {
  font-size: 24px;
  margin-bottom: 8px;
}

.recent-books {
  background: white;
  border-radius: 8px;
  padding: 25px;
}

.books-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 20px;
  margin-top: 15px;
}

.book-card {
  border: 1px solid #e8e8e8;
  border-radius: 8px;
  padding: 15px;
  text-align: center;
  transition: transform 0.3s;
}

.book-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 5px 15px rgba(0,0,0,0.1);
}

.book-cover {
  font-size: 40px;
  margin-bottom: 10px;
}

.book-card h4 {
  margin: 10px 0;
  font-size: 16px;
}

.book-author {
  color: #666;
  font-size: 14px;
  margin-bottom: 10px;
}

.borrow-btn {
  padding: 5px 15px;
  background: #1890ff;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.borrow-btn:hover {
  background: #40a9ff;
}
</style>