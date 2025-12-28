<template>
  <div class="app-container">
    <!-- 登录页特殊处理 -->
    <div v-if="$route.name === 'Login' || $route.name === 'Register'">
      <RouterView />
    </div>

    <!-- 其他页面使用主布局 -->
    <div v-else class="main-layout">
      <!-- 左侧主内容区 -->
      <div class="main-content">
        <div class="content-container">
          <RouterView />
        </div>
      </div>

      <!-- 右侧侧边栏 -->
      <div class="sidebar-right">
        <div class="sidebar-content">
          <!-- 图书馆Logo -->
          <div class="library-logo">
            <h2>📚 智能图书馆</h2>
            <p>知识无界 · 阅读无限</p >
          </div>

          <!-- 今日推荐 -->
          <div class="daily-recommend">
            <h3>📖 今日推荐</h3>
            <div class="recommend-book">
              <div class="book-cover-small">📘</div>
              <div class="book-info-small">
                <h4>Vue.js 3设计与实现</h4>
                <p>霍春阳 · 前端开发</p >
              </div>
            </div>
          </div>

          <!-- 快速统计 -->
          <div class="quick-stats">
            <h3>📊 数据统计</h3>
            <div class="stats-grid">
              <div class="stat-item">
                <div class="stat-number">1,256</div>
                <div class="stat-label">馆藏图书</div>
              </div>
              <div class="stat-item">
                <div class="stat-number">89</div>
                <div class="stat-label">今日借阅</div>
              </div>
            </div>
          </div>

          <!-- 系统公告 -->
          <div class="system-notice">
            <h3>📢 系统公告</h3>
            <ul>
              <li>📅 寒假借阅期限延长至30天</li>
              <li>🎁 新用户注册送100积分</li>
              <li>🏆 阅读打卡活动进行中</li>
            </ul>
          </div>

          <!-- 快速导航 -->
          <div class="quick-nav">
            <h3>🚀 快速导航</h3>
            <div class="nav-buttons">
              <button @click="goToPage('/home')" class="nav-btn">
                🏠 首页
              </button>
              <button @click="goToPage('/books')" class="nav-btn">
                📚 图书列表
              </button>
              <button @click="goToPage('/borrow')" class="nav-btn">
                📖 借阅记录
              </button>
              <button @click="goToPage('/community')" class="nav-btn">
                👥 学习社区
              </button>
              <button @click="goToPage('/recommend')" class="nav-btn">
                🔮 智能推荐
              </button>
              <button @click="goToPage('/user')" class="nav-btn">
                👤 个人中心
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'App',
  methods: {
    goToPage(path) {
      console.log(`尝试跳转到: ${path}`);
      this.$router.push(path).catch(err => {
        if (err.name !== 'NavigationDuplicated') {
          console.error(`跳转到 ${path} 失败:`, err);
        }
      });
    }
  },
  mounted() {
    console.log('App组件已挂载');
    console.log('当前路由:', this.$route);
  }
}
</script>

<style>
/* 全局样式重置 */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html, body {
  height: 100%;
  font-family: 'Microsoft YaHei', sans-serif;
  background: #f5f7fa;
}

#app {
  height: 100%;
}

/* 主布局容器 */
.app-container {
  height: 100%;
  background: #f5f7fa;
}

.main-layout {
  display: flex;
  height: 100vh;
  min-height: 100vh;
  width: 100%;
  margin: 0;
  padding: 0;
  position: relative;
}

/* === 左侧主内容区 === */
.main-content {
  flex: 1;
  max-width: calc(100vw - 320px);
  min-width: 0;
  padding: 25px 40px;
  padding-left: 50px;
  min-height: 100vh;
  background: white;
  overflow-y: auto;
  overflow-x: hidden;
  margin-right: 0;
  position: relative;
}

/* 内容容器 - 用于居中内容 */
.content-container {
  max-width: 1200px;
  width: 100%;
  margin: 0 auto;
  padding: 0 20px;
}

/* === 右侧侧边栏 === */
.sidebar-right {
  width: 320px;
  min-width: 320px;
  background: linear-gradient(135deg, #1a237e 0%, #283593 100%);
  color: white;
  padding: 25px 20px;
  position: sticky;
  top: 0;
  height: 100vh;
  overflow-y: auto;
  box-shadow: -2px 0 10px rgba(0,0,0,0.3);
  flex-shrink: 0;
}

.sidebar-content {
  display: flex;
  flex-direction: column;
  gap: 25px;
}

/* 图书馆Logo */
.library-logo {
  text-align: center;
  padding-bottom: 20px;
  border-bottom: 1px solid rgba(255,255,255,0.1);
}

.library-logo h2 {
  margin-bottom: 8px;
  font-size: 24px;
  color: white;
}

.library-logo p {
  color: rgba(255,255,255,0.8);
  font-size: 14px;
}

/* 今日推荐 */
.daily-recommend h3,
.quick-stats h3,
.system-notice h3,
.quick-nav h3 {
  font-size: 16px;
  margin-bottom: 15px;
  color: white;
  display: flex;
  align-items: center;
  gap: 8px;
}

.recommend-book {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 15px;
  background: rgba(255,255,255,0.1);
  border-radius: 8px;
  cursor: pointer;
  transition: background 0.3s;
}

.recommend-book:hover {
  background: rgba(255,255,255,0.2);
}

.book-cover-small {
  width: 50px;
  height: 50px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
}

.book-info-small h4 {
  font-size: 14px;
  margin-bottom: 4px;
  color: white;
}

.book-info-small p {
  font-size: 12px;
  color: rgba(255,255,255,0.7);
}

/* 快速统计 */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.stat-item {
  text-align: center;
  padding: 15px 10px;
  background: rgba(255,255,255,0.1);
  border-radius: 8px;
}

.stat-number {
  font-size: 20px;
  font-weight: bold;
  margin-bottom: 5px;
  color: white;
}

.stat-label {
  font-size: 12px;
  color: rgba(255,255,255,0.7);
}

/* 系统公告 */
.system-notice ul {
  list-style: none;
}

.system-notice li {
  padding: 10px 15px;
  background: rgba(255,255,255,0.1);
  border-radius: 6px;
  margin-bottom: 8px;
  font-size: 13px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.system-notice li:last-child {
  margin-bottom: 0;
}

/* 快速导航 */
.quick-nav {
  margin-top: 10px;
  padding: 15px;
  background: rgba(255,255,255,0.05);
  border-radius: 10px;
  border: 1px solid rgba(255,255,255,0.1);
}

.nav-buttons {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
}

.nav-btn {
  background: rgba(255,255,255,0.1);
  border: 1px solid rgba(255,255,255,0.2);
  color: white;
  padding: 10px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 13px;
  transition: all 0.3s;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  min-height: 44px;
}

.nav-btn:hover {
  background: rgba(255,255,255,0.2);
  transform: translateY(-2px);
}

.nav-btn:active {
  transform: translateY(0);
}

/* === 响应式调整 === */
@media (max-width: 1400px) {
  .main-content {
    max-width: calc(100vw - 300px);
    padding: 25px 35px;
    padding-left: 45px;
  }

  .sidebar-right {
    width: 300px;
    min-width: 300px;
    padding: 25px 18px;
  }
}

@media (max-width: 1200px) {
  .main-content {
    max-width: calc(100vw - 280px);
    padding: 20px 30px;
    padding-left: 40px;
  }

  .sidebar-right {
    width: 280px;
    min-width: 280px;
    padding: 25px 15px;
  }

  .content-container {
    max-width: 1100px;
  }
}

@media (max-width: 992px) {
  .main-layout {
    flex-direction: column;
  }

  .main-content {
    max-width: 100%;
    width: 100%;
    height: 70vh;
    padding: 20px !important;
    padding-left: 20px !important;
  }

  .content-container {
    max-width: 100%;
    padding: 0 15px;
  }

  .sidebar-right {
    width: 100%;
    min-width: 100%;
    height: 30vh;
    position: relative;
    padding: 20px;
  }

  .sidebar-content {
    flex-direction: row;
    flex-wrap: wrap;
    gap: 15px;
  }

  .library-logo,
  .daily-recommend,
  .quick-stats,
  .system-notice,
  .quick-nav {
    flex: 1;
    min-width: 200px;
  }

  .nav-buttons {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 768px) {
  .sidebar-content {
    flex-direction: column;
  }

  .main-content {
    height: 60vh;
    padding: 15px !important;
  }

  .sidebar-right {
    height: 40vh;
    padding: 15px;
  }

  .nav-buttons {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 480px) {
  .nav-buttons {
    grid-template-columns: 1fr;
  }
}

/* 登录注册页特殊样式 */
.login-page .main-content,
.register-page .main-content {
  max-width: 500px;
  margin: 50px auto;
  border-radius: 15px;
  padding: 40px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.2);
}
</style>
