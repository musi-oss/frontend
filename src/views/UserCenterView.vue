<template>
  <div class="user-center">
    <!-- 用户信息卡片 -->
    <div class="user-card">
      <div class="avatar-section">
        <div class="avatar">
          <span>{{ userInfo.name?.charAt(0) || 'U' }}</span>
        </div>
        <div class="user-basic">
          <h2>{{ userInfo.name || '用户' }}</h2>
          <p class="user-id">学号：{{ userInfo.studentId || '未设置' }}</p >
          <p class="user-role">
            <span class="role-tag">{{ userInfo.role === 'admin' ? '管理员' : '普通用户' }}</span>
          </p >
        </div>
      </div>
      
      <div class="user-stats">
        <div class="stat-item">
          <div class="stat-number">{{ stats.borrowedCount || 0 }}</div>
          <div class="stat-label">在借图书</div>
        </div>
        <div class="stat-item">
          <div class="stat-number">{{ stats.totalBorrowed || 0 }}</div>
          <div class="stat-label">累计借阅</div>
        </div>
        <div class="stat-item">
          <div class="stat-number">{{ stats.points || 0 }}</div>
          <div class="stat-label">积分</div>
        </div>
        <div class="stat-item">
          <div class="stat-number">{{ stats.days || 0 }}</div>
          <div class="stat-label">连续打卡</div>
        </div>
      </div>
    </div>
    
    <!-- 个人信息表单 -->
    <div class="info-form">
      <h3>个人信息</h3>
      <div class="form-grid">
        <div class="form-group">
          <label>姓名</label>
          <input v-model="editForm.name" placeholder="请输入姓名" />
        </div>
        <div class="form-group">
          <label>学号</label>
          <input v-model="editForm.studentId" placeholder="请输入学号" />
        </div>
        <div class="form-group">
          <label>邮箱</label>
          <input v-model="editForm.email" placeholder="请输入邮箱" />
        </div>
        <div class="form-group">
          <label>手机号</label>
          <input v-model="editForm.phone" placeholder="请输入手机号" />
        </div>
        <div class="form-group full-width">
          <label>个人简介</label>
          <textarea v-model="editForm.bio" placeholder="介绍一下自己..." rows="3"></textarea>
        </div>
      </div>
      <button class="save-btn" @click="saveInfo">保存修改</button>
    </div>
    
    <!-- 功能卡片 -->
    <div class="function-cards">
      <div class="card" @click="goToBorrowRecord">
        <div class="card-icon">📚</div>
        <h4>借阅记录</h4>
        <p>查看你的借阅历史</p >
      </div>
      <div class="card" @click="goToFavorites">
        <div class="card-icon">❤️</div>
        <h4>我的收藏</h4>
        <p>收藏的图书列表</p >
      </div>
      <div class="card" @click="goToNotes">
        <div class="card-icon">📝</div>
        <h4>学习笔记</h4>
        <p>查看学习笔记</p >
      </div>
      <div class="card" @click="goToSettings">
        <div class="card-icon">⚙️</div>
        <h4>账户设置</h4>
        <p>修改密码等设置</p >
      </div>
    </div>
    
    <!-- 最近借阅 -->
    <div class="recent-borrow">
      <h3>最近借阅</h3>
      <div v-if="recentBorrows.length > 0" class="borrow-list">
        <div v-for="item in recentBorrows" :key="item.id" class="borrow-item">
          <div class="book-info">
            <h4>{{ item.bookTitle }}</h4>
            <p>借阅时间：{{ formatDate(item.borrowDate) }}</p >
            <p>应还时间：{{ formatDate(item.returnDate) }}</p >
          </div>
          <div class="borrow-status">
            <span :class="['status', { overdue: item.isOverdue }]">
              {{ item.status === 'borrowed' ? '借阅中' : '已归还' }}
            </span>
            <button v-if="item.status === 'borrowed'" class="return-btn" @click="returnBook(item.id)">
              归还
            </button>
          </div>
        </div>
      </div>
      <div v-else class="empty-state">
        <p>暂无借阅记录</p >
        <button @click="goToBooks">去借书</button>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      userInfo: {},
      stats: {
        borrowedCount: 3,
        totalBorrowed: 12,
        points: 150,
        days: 7
      },
      editForm: {
        name: '',
        studentId: '',
        email: '',
        phone: '',
        bio: ''
      },
      recentBorrows: [
        {
          id: 1,
          bookTitle: 'Vue.js 3设计与实现',
          borrowDate: '2025-12-15',
          returnDate: '2025-12-29',
          status: 'borrowed',
          isOverdue: false
        },
        {
          id: 2,
          bookTitle: 'Spring Boot实战',
          borrowDate: '2025-12-10',
          returnDate: '2025-12-24',
          status: 'returned',
          isOverdue: false
        },
        {
          id: 3,
          bookTitle: '算法导论',
          borrowDate: '2025-12-01',
          returnDate: '2025-12-15',
          status: 'borrowed',
          isOverdue: true
        }
      ]
    }
  },
  created() {
    this.loadUserInfo()
  },
  methods: {
    loadUserInfo() {
      // 从本地存储加载用户信息
      const userStr = localStorage.getItem('user')
      if (userStr) {
        this.userInfo = JSON.parse(userStr)
        // 填充表单
        this.editForm = { ...this.editForm, ...this.userInfo }
      }
    },
    saveInfo() {
      // 模拟保存用户信息
      localStorage.setItem('user', JSON.stringify({
        ...this.userInfo,
        ...this.editForm
      }))
      alert('个人信息已保存！')
    },
    goToBorrowRecord() {
      this.$router.push('/borrow')
    },
    goToFavorites() {
      alert('跳转到收藏页面')
    },
    goToNotes() {
      alert('跳转到笔记页面')
    },
    goToSettings() {
      alert('跳转到设置页面')
    },
    goToBooks() {
      this.$router.push('/books')
    },
    returnBook(id) {
      if (confirm('确定要归还这本书吗？')) {
        const index = this.recentBorrows.findIndex(item => item.id === id)
        if (index !== -1) {
          this.recentBorrows[index].status = 'returned'
          this.stats.borrowedCount--
          alert('归还成功！')
        }
      }
    },
    formatDate(dateStr) {
      return dateStr
    }
  }
}
</script>

<style scoped>
.user-center {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

/* 用户信息卡片 */
.user-card {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 15px;
  padding: 30px;
  color: white;
  margin-bottom: 30px;
}

.avatar-section {
  display: flex;
  align-items: center;
  margin-bottom: 25px;
}

.avatar {
  width: 80px;
  height: 80px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32px;
  font-weight: bold;
  margin-right: 20px;
}

.user-basic h2 {
  margin: 0 0 8px 0;
  font-size: 28px;
}

.user-id {
  margin: 0 0 10px 0;
  opacity: 0.9;
}

.role-tag {
  background: rgba(255, 255, 255, 0.2);
  padding: 3px 10px;
  border-radius: 12px;
  font-size: 12px;
}

.user-stats {
  display: flex;
  justify-content: space-around;
  border-top: 1px solid rgba(255, 255, 255, 0.2);
  padding-top: 25px;
}

.stat-item {
  text-align: center;
}

.stat-number {
  font-size: 32px;
  font-weight: bold;
  margin-bottom: 5px;
}

.stat-label {
  font-size: 14px;
  opacity: 0.9;
}

/* 个人信息表单 */
.info-form {
  background: white;
  border-radius: 10px;
  padding: 25px;
  margin-bottom: 30px;
  box-shadow: 0 2px 12px rgba(0,0,0,0.1);
}

.info-form h3 {
  margin: 0 0 20px 0;
  color: #333;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
  margin-bottom: 20px;
}

.form-group {
  display: flex;
  flex-direction: column;
}

.form-group.full-width {
  grid-column: 1 / -1;
}

.form-group label {
  margin-bottom: 8px;
  color: #666;
  font-size: 14px;
}

.form-group input,
.form-group textarea {
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 5px;
  font-size: 14px;
}

.form-group textarea {
  resize: vertical;
}

.save-btn {
  background: #667eea;
  color: white;
  border: none;
  padding: 12px 30px;
  border-radius: 5px;
  cursor: pointer;
  font-size: 16px;
  transition: background 0.3s;
}

.save-btn:hover {
  background: #5a6fd8;
}

/* 功能卡片 */
.function-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}

.card {
  background: white;
  border-radius: 10px;
  padding: 20px;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.card:hover {
  transform: translateY(-5px);
  box-shadow: 0 5px 15px rgba(0,0,0,0.2);
}

.card-icon {
  font-size: 36px;
  margin-bottom: 15px;
}

.card h4 {
  margin: 0 0 10px 0;
  color: #333;
}

.card p {
  margin: 0;
  color: #666;
  font-size: 14px;
}

/* 最近借阅 */
.recent-borrow {
  background: white;
  border-radius: 10px;
  padding: 25px;
  box-shadow: 0 2px 12px rgba(0,0,0,0.1);
}

.borrow-list {
  margin-top: 15px;
}

.borrow-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px;
  border: 1px solid #e8e8e8;
  border-radius: 8px;
  margin-bottom: 10px;
  transition: background 0.3s;
}

.borrow-item:hover {
  background: #f9f9f9;
}

.borrow-item h4 {
  margin: 0 0 8px 0;
  color: #333;
}

.borrow-item p {
  margin: 0;
  color: #666;
  font-size: 13px;
}

.borrow-status {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 10px;
}

.status {
  padding: 3px 10px;
  border-radius: 12px;
  font-size: 12px;
  background: #52c41a;
  color: white;
}

.status.overdue {
  background: #f5222d;
}

.return-btn {
  padding: 5px 15px;
  background: #1890ff;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 12px;
}

.return-btn:hover {
  background: #40a9ff;
}

.empty-state {
  text-align: center;
  padding: 40px;
  color: #999;
}

.empty-state button {
  margin-top: 15px;
  padding: 8px 20px;
  background: #667eea;
  color: white;
  border: none;
  border-radius: 5px;
  cursor: pointer;
}
</style>