<template>
  <div class="borrow-record">
    <!-- 页面标题和筛选 -->
    <div class="page-header">
      <h1>📚 借阅记录</h1>
      <div class="filter-controls">
        <div class="filter-group">
          <label>状态筛选：</label>
          <select v-model="filterStatus" @change="filterRecords">
            <option value="all">全部</option>
            <option value="borrowed">借阅中</option>
            <option value="returned">已归还</option>
            <option value="overdue">已逾期</option>
          </select>
        </div>
        <div class="search-box">
          <input v-model="searchText" placeholder="搜索图书..." />
          <button @click="searchRecords">搜索</button>
        </div>
      </div>
    </div>
    
    <!-- 统计卡片 -->
    <div class="stats-cards">
      <div class="stat-card">
        <div class="stat-icon">📖</div>
        <div class="stat-content">
          <div class="stat-number">{{ stats.total }}</div>
          <div class="stat-label">总借阅量</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">⏳</div>
        <div class="stat-content">
          <div class="stat-number">{{ stats.borrowing }}</div>
          <div class="stat-label">在借中</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">⚠️</div>
        <div class="stat-content">
          <div class="stat-number">{{ stats.overdue }}</div>
          <div class="stat-label">已逾期</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">✅</div>
        <div class="stat-content">
          <div class="stat-number">{{ stats.returned }}</div>
          <div class="stat-label">已归还</div>
        </div>
      </div>
    </div>
    
    <!-- 借阅记录表格 -->
    <div class="records-table">
      <div class="table-header">
        <div class="header-cell" style="width: 30%;">图书信息</div>
        <div class="header-cell" style="width: 15%;">借阅时间</div>
        <div class="header-cell" style="width: 15%;">应还时间</div>
        <div class="header-cell" style="width: 15%;">实际归还</div>
        <div class="header-cell" style="width: 15%;">状态</div>
        <div class="header-cell" style="width: 10%;">操作</div>
      </div>
      
      <div class="table-body">
        <div v-for="record in filteredRecords" :key="record.id" class="table-row">
          <div class="table-cell" style="width: 30%;">
            <div class="book-info-cell">
              <div class="book-cover-small">
                <span>📗</span>
              </div>
              <div class="book-details">
                <h4>{{ record.bookTitle }}</h4>
                <p class="book-author">作者：{{ record.author }}</p >
                <p class="book-isbn">ISBN：{{ record.isbn }}</p >
              </div>
            </div>
          </div>
          
          <div class="table-cell" style="width: 15%;">
            {{ formatDate(record.borrowDate) }}
          </div>
          
          <div class="table-cell" style="width: 15%;">
            <span :class="{ 'overdue-text': record.isOverdue }">
              {{ formatDate(record.dueDate) }}
            </span>
          </div>
          
          <div class="table-cell" style="width: 15%;">
            {{ record.returnDate ? formatDate(record.returnDate) : '--' }}
          </div>
          
          <div class="table-cell" style="width: 15%;">
            <span :class="['status-badge', getStatusClass(record)]">
              {{ getStatusText(record) }}
            </span>
            <div v-if="record.isOverdue && record.status === 'borrowed'" class="overdue-days">
              逾期{{ calculateOverdueDays(record.dueDate) }}天
            </div>
          </div>
          
          <div class="table-cell" style="width: 10%;">
            <div class="action-buttons">
              <button 
                v-if="record.status === 'borrowed'" 
                @click="returnBook(record.id)"
                class="action-btn return-btn"
              >
                归还
              </button>
              <button 
                v-if="record.status === 'returned'"
                @click="reborrowBook(record.id)"
                class="action-btn reborrow-btn"
              >
                再借
              </button>
              <button 
                @click="viewBookDetail(record.bookId)"
                class="action-btn detail-btn"
              >
                详情
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 空状态 -->
    <div v-if="filteredRecords.length === 0" class="empty-state">
      <div class="empty-icon">📭</div>
      <h3>暂无借阅记录</h3>
      <p>快去借阅你的第一本书吧！</p >
      <button @click="goToBookList" class="primary-btn">浏览图书</button>
    </div>
    
    <!-- 分页 -->
    <div v-if="filteredRecords.length > 0" class="pagination">
      <button :disabled="currentPage === 1" @click="prevPage">上一页</button>
      <span>第 {{ currentPage }} 页</span>
      <button :disabled="currentPage * pageSize >= totalRecords" @click="nextPage">下一页</button>
    </div>
    
    <!-- 操作说明 -->
    <div class="instructions">
      <h3>📋 借阅规则说明</h3>
      <ul>
        <li>📚 每本图书最长借阅期为 <strong>14天</strong></li>
        <li>⏰ 逾期归还将扣除信用积分</li>
        <li>🔁 图书归还后可再次借阅</li>
        <li>⭐ 按时归还可获得积分奖励</li>
      </ul>
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      filterStatus: 'all',
      searchText: '',
      currentPage: 1,
      pageSize: 10,
      totalRecords: 0,
      stats: {
        total: 0,
        borrowing: 0,
        overdue: 0,
        returned: 0
      },
      allRecords: [
        {
          id: 1,
          bookId: 101,
          bookTitle: 'Vue.js 3设计与实现',
          author: '霍春阳',
          isbn: '9787115591134',
          borrowDate: '2025-12-10',
          dueDate: '2025-12-24',
          returnDate: null,
          status: 'borrowed',
          isOverdue: false
        },
        {
          id: 2,
          bookId: 102,
          bookTitle: 'Spring Boot实战',
          author: '王松',
          isbn: '9787115485587',
          borrowDate: '2025-12-01',
          dueDate: '2025-12-15',
          returnDate: '2025-12-14',
          status: 'returned',
          isOverdue: false
        },
        {
          id: 3,
          bookId: 103,
          bookTitle: '算法导论',
          author: 'Thomas H. Cormen',
          isbn: '9787115354593',
          borrowDate: '2025-11-20',
          dueDate: '2025-12-04',
          returnDate: null,
          status: 'borrowed',
          isOverdue: true
        },
        {
          id: 4,
          bookId: 104,
          bookTitle: '数据库系统概念',
          author: 'Abraham Silberschatz',
          isbn: '9787115277892',
          borrowDate: '2025-11-15',
          dueDate: '2025-11-29',
          returnDate: '2025-11-28',
          status: 'returned',
          isOverdue: false
        },
        {
          id: 5,
          bookId: 105,
          bookTitle: '计算机网络',
          author: '谢希仁',
          isbn: '9787121234567',
          borrowDate: '2025-12-05',
          dueDate: '2025-12-19',
          returnDate: null,
          status: 'borrowed',
          isOverdue: false
        }
      ]
    }
  },
  computed: {
    filteredRecords() {
      let records = this.allRecords
      
      // 状态筛选
      if (this.filterStatus !== 'all') {
        records = records.filter(record => {
          if (this.filterStatus === 'overdue') {
            return record.isOverdue && record.status === 'borrowed'
          }
          return record.status === this.filterStatus
        })
      }
      
      // 搜索筛选
      if (this.searchText) {
        const search = this.searchText.toLowerCase()
        records = records.filter(record => 
          record.bookTitle.toLowerCase().includes(search) ||
          record.author.toLowerCase().includes(search) ||
          record.isbn.includes(search)
        )
      }
      
      // 分页
      this.totalRecords = records.length
      const start = (this.currentPage - 1) * this.pageSize
      const end = start + this.pageSize
      return records.slice(start, end)
    }
  },
  created() {
    this.calculateStats()
  },
  methods: {
    calculateStats() {
      this.stats.total = this.allRecords.length
      this.stats.borrowing = this.allRecords.filter(r => r.status === 'borrowed').length
      this.stats.overdue = this.allRecords.filter(r => r.isOverdue && r.status === 'borrowed').length
      this.stats.returned = this.allRecords.filter(r => r.status === 'returned').length
    },
    
    filterRecords() {
      this.currentPage = 1
    },
    
    searchRecords() {
      this.currentPage = 1
    },
    
    getStatusClass(record) {
      if (record.status === 'returned') return 'status-returned'
      if (record.isOverdue) return 'status-overdue'
      return 'status-borrowing'
    },
    
    getStatusText(record) {
      if (record.status === 'returned') return '已归还'
      if (record.isOverdue) return '已逾期'
      return '借阅中'
    },
    
    calculateOverdueDays(dueDate) {
      const due = new Date(dueDate)
      const now = new Date()
      const diff = now - due
      return Math.max(0, Math.floor(diff / (1000 * 60 * 60 * 24)))
    },
    
    formatDate(dateStr) {
      if (!dateStr) return '--'
      const date = new Date(dateStr)
      return `${date.getMonth() + 1}/${date.getDate()}`
    },
    
    returnBook(id) {
      if (confirm('确定要归还这本书吗？')) {
        const record = this.allRecords.find(r => r.id === id)
        if (record) {
          record.status = 'returned'
          record.returnDate = new Date().toISOString().split('T')[0]
          record.isOverdue = false
          this.calculateStats()
          alert('归还成功！')
        }
      }
    },
    
    reborrowBook(id) {
      const record = this.allRecords.find(r => r.id === id)
      if (record) {
        const today = new Date()
        const dueDate = new Date(today)
        dueDate.setDate(dueDate.getDate() + 14)
        
        this.allRecords.push({
          id: this.allRecords.length + 1,
          bookId: record.bookId,
          bookTitle: record.bookTitle,
          author: record.author,
          isbn: record.isbn,
          borrowDate: today.toISOString().split('T')[0],
          dueDate: dueDate.toISOString().split('T')[0],
          returnDate: null,
          status: 'borrowed',
          isOverdue: false
        })
        
        this.calculateStats()
        alert('再次借阅成功！')
      }
    },
    
    viewBookDetail(bookId) {
      // 暂时用alert模拟
      alert(`查看图书详情：${bookId}`)
      // 实际应该跳转到：this.$router.push(`/books/${bookId}`)
    },
    
    goToBookList() {
      this.$router.push('/books')
    },
    
    prevPage() {
      if (this.currentPage > 1) this.currentPage--
    },
    
    nextPage() {
      if (this.currentPage * this.pageSize < this.totalRecords) this.currentPage++
    }
  }
}
</script>

<style scoped>
.borrow-record {
  padding: 20px;
  max-width: 1400px;
  margin: 0 auto;
}

/* 页面头部 */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
  flex-wrap: wrap;
  gap: 20px;
}

.page-header h1 {
  margin: 0;
  color: #333;
}

.filter-controls {
  display: flex;
  gap: 20px;
  align-items: center;
  flex-wrap: wrap;
}

.filter-group {
  display: flex;
  align-items: center;
  gap: 10px;
}

.filter-group select {
  padding: 8px 15px;
  border: 1px solid #ddd;
  border-radius: 5px;
  background: white;
  cursor: pointer;
}

.search-box {
  display: flex;
}

.search-box input {
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-right: none;
  border-radius: 5px 0 0 5px;
  width: 200px;
}

.search-box button {
  padding: 8px 15px;
  background: #667eea;
  color: white;
  border: none;
  border-radius: 0 5px 5px 0;
  cursor: pointer;
}

/* 统计卡片 */
.stats-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}

.stat-card {
  background: white;
  border-radius: 10px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 20px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  transition: transform 0.3s;
}

.stat-card:hover {
  transform: translateY(-5px);
}

.stat-icon {
  font-size: 40px;
}

.stat-content {
  flex: 1;
}

.stat-number {
  font-size: 32px;
  font-weight: bold;
  color: #333;
  margin-bottom: 5px;
}

.stat-label {
  color: #666;
  font-size: 14px;
}

/* 表格 */
.records-table {
  background: white;
  border-radius: 10px;
  overflow: hidden;
  box-shadow: 0 2px 12px rgba(0,0,0,0.1);
  margin-bottom: 30px;
}

.table-header {
  display: flex;
  background: #f5f5f5;
  padding: 15px 20px;
  border-bottom: 2px solid #e8e8e8;
  font-weight: bold;
  color: #333;
}

.header-cell {
  padding: 0 10px;
}

.table-body {
  max-height: 500px;
  overflow-y: auto;
}

.table-row {
  display: flex;
  padding: 20px;
  border-bottom: 1px solid #f0f0f0;
  align-items: center;
  transition: background 0.3s;
}

.table-row:hover {
  background: #f9f9f9;
}

.table-cell {
  padding: 0 10px;
}

/* 图书信息单元格 */
.book-info-cell {
  display: flex;
  align-items: center;
  gap: 15px;
}

.book-cover-small {
  width: 40px;
  height: 40px;
  background: #f0f2f5;
  border-radius: 5px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
}

.book-details h4 {
  margin: 0 0 5px 0;
  font-size: 14px;
  color: #333;
}

.book-author, .book-isbn {
  margin: 2px 0;
  font-size: 12px;
  color: #666;
}

/* 状态样式 */
.overdue-text {
  color: #f5222d;
  font-weight: bold;
}

.status-badge {
  padding: 4px 10px;
  border-radius: 12px;
  font-size: 12px;
  display: inline-block;
  color: white;
}

.status-borrowing {
  background: #1890ff;
}

.status-overdue {
  background: #f5222d;
}

.status-returned {
  background: #52c41a;
}

.overdue-days {
  font-size: 11px;
  color: #f5222d;
  margin-top: 5px;
}

/* 操作按钮 */
.action-buttons {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.action-btn {
  padding: 5px 10px;
  border: none;
  border-radius: 4px;
  font-size: 12px;
  cursor: pointer;
  transition: opacity 0.3s;
}

.action-btn:hover {
  opacity: 0.8;
}

.return-btn {
  background: #1890ff;
  color: white;
}

.reborrow-btn {
  background: #52c41a;
  color: white;
}

.detail-btn {
  background: #f0f2f5;
  color: #666;
}

/* 空状态 */
.empty-state {
  text-align: center;
  padding: 60px 20px;
  background: white;
  border-radius: 10px;
  margin: 30px 0;
}

.empty-icon {
  font-size: 60px;
  margin-bottom: 20px;
}

.empty-state h3 {
  margin: 0 0 10px 0;
  color: #333;
}

.empty-state p {
  color: #666;
  margin-bottom: 20px;
}

.primary-btn {
  padding: 10px 30px;
  background: #667eea;
  color: white;
  border: none;
  border-radius: 5px;
  cursor: pointer;
  font-size: 16px;
}

/* 分页 */
.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 20px;
  margin: 30px 0;
}

.pagination button {
  padding: 8px 20px;
  border: 1px solid #ddd;
  background: white;
  border-radius: 5px;
  cursor: pointer;
}

.pagination button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* 说明区域 */
.instructions {
  background: #f0f2f5;
  border-radius: 10px;
  padding: 25px;
  margin-top: 30px;
}

.instructions h3 {
  margin: 0 0 15px 0;
  color: #333;
}

.instructions ul {
  margin: 0;
  padding-left: 20px;
  color: #666;
}

.instructions li {
  margin-bottom: 8px;
}

.instructions strong {
  color: #333;
}
</style>