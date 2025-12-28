<template>
  <div class="book-detail-page">
    <!-- 返回按钮 -->
    <div class="back-nav">
      <button @click="goBack" class="back-btn">
        ← 返回图书列表
      </button>
    </div>

    <div class="detail-container">
      <!-- 左侧：图书封面和信息 -->
      <div class="book-info">
        <div class="book-cover-large">
          <span v-if="!book.coverUrl">📚</span>
          <img v-else :src="book.coverUrl" :alt="book.title" />
        </div>

        <div class="basic-info">
          <h1 class="book-title">{{ book.title }}</h1>
          <p class="book-author">作者：{{ book.author }}</p >
          <p class="book-isbn">ISBN：{{ book.isbn || '暂无' }}</p >
          <p class="book-publisher">出版社：{{ book.publisher || '未知' }}</p >
          <p class="book-category">分类：{{ book.category || '未分类' }}</p >

          <div class="status-info">
            <span :class="['status-tag', book.available ? 'available' : 'unavailable']">
              {{ book.available ? '可借阅' : '已借出' }}
            </span>
            <span class="stock-info">馆藏：{{ book.stock || 1 }} 本</span>
          </div>

          <div class="action-buttons">
            <button
              v-if="book.available"
              @click="borrowBook"
              class="borrow-btn primary-btn"
              :disabled="borrowing"
            >
              {{ borrowing ? '借阅中...' : '📖 立即借阅' }}
            </button>
            <button v-else class="borrow-btn disabled-btn" disabled>
              ⏳ 暂时不可借
            </button>

            <button @click="toggleFavorite" class="favorite-btn">
              {{ isFavorite ? '❤️ 已收藏' : '🤍 加入收藏' }}
            </button>

            <button @click="shareBook" class="share-btn">
              🔗 分享
            </button>
          </div>
        </div>
      </div>

      <!-- 右侧：详细信息 -->
      <div class="detail-content">
        <div class="detail-section">
          <h3>📝 图书简介</h3>
          <p class="book-description">
            {{ book.description || '暂无简介' }}
          </p >
        </div>

        <div class="detail-section">
          <h3>🏷️ 标签</h3>
          <div class="tags">
            <span v-for="tag in book.tags" :key="tag" class="tag">
              {{ tag }}
            </span>
            <span v-if="!book.tags || book.tags.length === 0" class="no-tags">
              暂无标签
            </span>
          </div>
        </div>

        <div class="detail-section">
          <h3>📊 借阅信息</h3>
          <div class="borrow-stats">
            <div class="stat-item">
              <div class="stat-number">{{ book.borrowCount || 0 }}</div>
              <div class="stat-label">累计借阅</div>
            </div>
            <div class="stat-item">
              <div class="stat-number">{{ book.rating || '暂无' }}</div>
              <div class="stat-label">评分</div>
            </div>
            <div class="stat-item">
              <div class="stat-number">{{ book.commentCount || 0 }}</div>
              <div class="stat-label">评论</div>
            </div>
          </div>
        </div>

        <!-- 相关推荐 -->
        <div class="detail-section" v-if="relatedBooks.length > 0">
          <h3>📚 相关推荐</h3>
          <div class="related-books">
            <div
              v-for="related in relatedBooks"
              :key="related.id"
              class="related-book"
              @click="goToBook(related.id)"
            >
              <div class="related-cover">
                <span>📗</span>
              </div>
              <h4>{{ related.title }}</h4>
              <p>{{ related.author }}</p >
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 评论区（简化版） -->
    <div class="comments-section">
      <h3>💬 读者评论</h3>
      <div v-if="comments.length > 0" class="comments-list">
        <div v-for="comment in comments" :key="comment.id" class="comment">
          <div class="comment-user">
            <span class="user-avatar">{{ comment.userName?.charAt(0) || 'U' }}</span>
            <span class="user-name">{{ comment.userName || '匿名用户' }}</span>
            <span class="comment-time">{{ comment.time }}</span>
          </div>
          <p class="comment-content">{{ comment.content }}</p >
        </div>
      </div>
      <div v-else class="no-comments">
        <p>暂无评论，快来第一个评论吧！</p >
        <button @click="showCommentInput = true" class="comment-btn">
          发表评论
        </button>
      </div>

      <!-- 评论输入框 -->
      <div v-if="showCommentInput" class="comment-input">
        <textarea v-model="newComment" placeholder="写下你的评论..." rows="3"></textarea>
        <button @click="submitComment" class="submit-comment-btn">提交评论</button>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      bookId: null,
      book: {},
      isFavorite: false,
      borrowing: false,
      showCommentInput: false,
      newComment: '',
      relatedBooks: [],
      comments: [
        {
          id: 1,
          userName: '张三',
          time: '2025-12-20',
          content: '这本书非常不错，讲解很详细！'
        },
        {
          id: 2,
          userName: '李四',
          time: '2025-12-18',
          content: '适合前端开发者深入学习'
        }
      ]
    }
  },
  created() {
    // 获取路由参数中的图书ID
    this.bookId = this.$route.params.id
    this.loadBookDetail()
    this.loadRelatedBooks()
    this.checkFavorite()
  },
  methods: {
    loadBookDetail() {
      // 模拟数据 - 实际应调用API
      this.book = {
        id: this.bookId,
        title: this.bookId == 1 ? 'Vue.js 3设计与实现' : 'Spring Boot实战',
        author: this.bookId == 1 ? '霍春阳' : '王松',
        isbn: '9787115591134',
        publisher: '人民邮电出版社',
        category: '计算机/前端开发',
        description: '本书由Vue.js官方团队成员霍春阳倾力打造，深入解析Vue.js 3框架的设计原理与实现细节。全书共六部分，从源码角度出发，针对架构设计、响应式系统、渲染器、组件化等方面展开细致讨论。',
        coverUrl: '',
        available: true,
        stock: 3,
        borrowCount: 156,
        rating: '9.2',
        commentCount: 24,
        tags: ['前端开发', 'Vue.js', 'JavaScript', '框架设计']
      }
    },

    loadRelatedBooks() {
      // 模拟相关图书
      this.relatedBooks = [
        { id: 2, title: 'Spring Boot实战', author: '王松' },
        { id: 3, title: 'React设计原理', author: '卡颂' },
        { id: 4, title: 'JavaScript高级程序设计', author: '尼古拉斯' }
      ]
    },

    checkFavorite() {
      // 检查是否已收藏
      const favorites = JSON.parse(localStorage.getItem('favorites') || '[]')
      this.isFavorite = favorites.includes(this.bookId)
    },

    goBack() {
      this.$router.push('/books')
    },

    goToBook(id) {
      this.$router.push(`/books/${id}`)
    },

    borrowBook() {
      this.borrowing = true
      setTimeout(() => {
        alert(`成功借阅《${this.book.title}》！`)
        this.book.available = false
        this.book.stock -= 1
        this.borrowing = false
      }, 1000)
    },

    toggleFavorite() {
      this.isFavorite = !this.isFavorite
      let favorites = JSON.parse(localStorage.getItem('favorites') || '[]')

      if (this.isFavorite) {
        if (!favorites.includes(this.bookId)) {
          favorites.push(this.bookId)
        }
        alert('已加入收藏！')
      } else {
        favorites = favorites.filter(id => id !== this.bookId)
        alert('已取消收藏！')
      }

      localStorage.setItem('favorites', JSON.stringify(favorites))
    },

    shareBook() {
      const shareUrl = `${window.location.origin}/books/${this.bookId}`
      navigator.clipboard.writeText(shareUrl)
        .then(() => alert('链接已复制到剪贴板！'))
        .catch(() => {
          // 兼容性处理
          const input = document.createElement('input')
          input.value = shareUrl
          document.body.appendChild(input)
          input.select()
          document.execCommand('copy')
          document.body.removeChild(input)
          alert('链接已复制到剪贴板！')
        })
    },

    submitComment() {
      if (!this.newComment.trim()) {
        alert('请输入评论内容')
        return
      }

      const comment = {
        id: this.comments.length + 1,
        userName: JSON.parse(localStorage.getItem('user') || '{}').name || '匿名用户',
        time: new Date().toLocaleDateString(),
        content: this.newComment
      }

      this.comments.unshift(comment)
      this.newComment = ''
      this.showCommentInput = false
      alert('评论发表成功！')
    }
  }
}
</script>

<style scoped>
.book-detail-page {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

/* 返回导航 */
.back-nav {
  margin-bottom: 20px;
}

.back-btn {
  padding: 8px 15px;
  background: #f0f2f5;
  border: 1px solid #ddd;
  border-radius: 5px;
  cursor: pointer;
  color: #666;
}

.back-btn:hover {
  background: #e8e8e8;
}

/* 详情容器 */
.detail-container {
  display: grid;
  grid-template-columns: 300px 1fr;
  gap: 40px;
  margin-bottom: 40px;
}

@media (max-width: 900px) {
  .detail-container {
    grid-template-columns: 1fr;
  }
}

/* 图书封面 */
.book-cover-large {
  width: 280px;
  height: 380px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 80px;
  color: white;
  margin-bottom: 20px;
  overflow: hidden;
}

.book-cover-large img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* 基本信息 */
.basic-info {
  padding: 10px 0;
}

.book-title {
  font-size: 28px;
  margin: 0 0 10px 0;
  color: #333;
  line-height: 1.3;
}

.book-author,
.book-isbn,
.book-publisher,
.book-category {
  margin: 8px 0;
  color: #666;
  font-size: 15px;
}

/* 状态标签 */
.status-info {
  margin: 20px 0;
  display: flex;
  align-items: center;
  gap: 15px;
}

.status-tag {
  padding: 6px 15px;
  border-radius: 15px;
  font-size: 14px;
  font-weight: bold;
}

.status-tag.available {
  background: #52c41a;
  color: white;
}

.status-tag.unavailable {
  background: #f5222d;
  color: white;
}

.stock-info {
  color: #666;
  font-size: 14px;
}

/* 操作按钮 */
.action-buttons {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 25px;
}

.primary-btn {
  padding: 12px 20px;
  background: #1890ff;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  cursor: pointer;
  transition: background 0.3s;
}

.primary-btn:hover {
  background: #40a9ff;
}

.primary-btn:disabled {
  background: #d9d9d9;
  cursor: not-allowed;
}

.favorite-btn,
.share-btn {
  padding: 10px 20px;
  background: #fafafa;
  border: 1px solid #d9d9d9;
  border-radius: 8px;
  cursor: pointer;
  font-size: 15px;
  transition: all 0.3s;
}

.favorite-btn:hover,
.share-btn:hover {
  background: #f0f0f0;
}

.disabled-btn {
  padding: 12px 20px;
  background: #f5f5f5;
  color: #999;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 16px;
  cursor: not-allowed;
}

/* 详情内容 */
.detail-section {
  margin-bottom: 30px;
}

.detail-section h3 {
  margin: 0 0 15px 0;
  color: #333;
  font-size: 18px;
  border-bottom: 2px solid #f0f2f5;
  padding-bottom: 8px;
}

.book-description {
  line-height: 1.8;
  color: #444;
  font-size: 15px;
}

/* 标签 */
.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.tag {
  padding: 5px 12px;
  background: #f0f2f5;
  color: #5a6fd8;
  border-radius: 15px;
  font-size: 13px;
}

.no-tags {
  color: #999;
  font-style: italic;
}

/* 统计信息 */
.borrow-stats {
  display: flex;
  gap: 30px;
}

.stat-item {
  text-align: center;
}

.stat-number {
  font-size: 24px;
  font-weight: bold;
  color: #1890ff;
  margin-bottom: 5px;
}

.stat-label {
  color: #666;
  font-size: 13px;
}

/* 相关推荐 */
.related-books {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 20px;
}

.related-book {
  border: 1px solid #e8e8e8;
  border-radius: 8px;
  padding: 15px;
  cursor: pointer;
  transition: all 0.3s;
  text-align: center;
}

.related-book:hover {
  transform: translateY(-5px);
  box-shadow: 0 5px 15px rgba(0,0,0,0.1);
}

.related-cover {
  font-size: 40px;
  margin-bottom: 10px;
}

.related-book h4 {
  margin: 0 0 5px 0;
  font-size: 14px;
  color: #333;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.related-book p {
  margin: 0;
  color: #666;
  font-size: 12px;
}

/* 评论区 */
.comments-section {
  background: white;
  border-radius: 10px;
  padding: 25px;
  margin-top: 30px;
  box-shadow: 0 2px 12px rgba(0,0,0,0.1);
}

.comment {
  border-bottom: 1px solid #f0f0f0;
  padding: 15px 0;
}

.comment:last-child {
  border-bottom: none;
}

.comment-user {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
}

.user-avatar {
  width: 30px;
  height: 30px;
  background: #667eea;
  color: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
}

.user-name {
  font-weight: bold;
  color: #333;
}

.comment-time {
  color: #999;
  font-size: 12px;
}

.comment-content {
  margin: 0;
  color: #444;
  line-height: 1.6;
}

.no-comments {
  text-align: center;
  padding: 30px;
  color: #999;
}

.comment-btn {
  margin-top: 15px;
  padding: 8px 20px;
  background: #667eea;
  color: white;
  border: none;
  border-radius: 5px;
  cursor: pointer;
}

.comment-input {
  margin-top: 20px;
}

.comment-input textarea {
  width: 100%;
  padding: 12px;
  border: 1px solid #ddd;
  border-radius: 5px;
  font-size: 14px;
  resize: vertical;
  margin-bottom: 10px;
}

.submit-comment-btn {
  padding: 8px 20px;
  background: #52c41a;
  color: white;
  border: none;
  border-radius: 5px;
  cursor: pointer;
}
</style>
