<template>
  <div class="recommend-page">
    <!-- 页面标题 -->
    <div class="page-header">
      <h1>📚 智能推荐</h1>
      <p class="subtitle">基于您的阅读历史和偏好，为您推荐最合适的图书</p >
    </div>

    <!-- 推荐算法选择 -->
    <div class="algorithm-selector">
      <h3>🎯 推荐算法选择</h3>
      <div class="algorithm-tabs">
        <button
          v-for="algo in algorithms"
          :key="algo.id"
          :class="['algo-tab', { 'active': currentAlgorithm === algo.id }]"
          @click="switchAlgorithm(algo.id)"
        >
          {{ algo.name }}
          <span class="algo-desc">{{ algo.description }}</span>
        </button>
      </div>
    </div>

    <!-- 推荐结果 -->
    <div class="recommendation-results">
      <div class="results-header">
        <h2>📖 为您推荐的图书</h2>
        <div class="results-info">
          <span class="result-count">共 {{ filteredBooks.length }} 本图书</span>
          <button class="refresh-btn" @click="refreshRecommendations">
            <i class="refresh-icon">🔄</i> 刷新推荐
          </button>
        </div>
      </div>

      <!-- 加载状态 -->
      <div v-if="loading" class="loading">
        <div class="loading-spinner"></div>
        <p>正在为您智能推荐...</p >
      </div>

      <!-- 图书展示 -->
      <div v-else-if="filteredBooks.length > 0" class="books-grid">
        <div
          v-for="book in paginatedBooks"
          :key="book.id"
          class="book-card"
          @click="viewBookDetail(book.id)"
        >
          <div class="book-image">
            < img :src="book.cover || '/default-book.jpg'" :alt="book.title">
            <div class="book-tags">
              <span class="tag" :style="{ backgroundColor: getTagColor(book.category) }">
                {{ book.category }}
              </span>
              <span class="tag hot" v-if="book.isHot">热门</span>
            </div>
          </div>
          <div class="book-info">
            <h3 class="book-title">{{ book.title }}</h3>
            <p class="book-author">作者：{{ book.author }}</p >
            <div class="book-meta">
              <span class="meta-item">
                <i class="star-icon">⭐</i> {{ book.rating || 4.5 }}
              </span>
              <span class="meta-item">
                <i class="user-icon">👥</i> {{ book.readCount || 0 }}
              </span>
            </div>
            <p class="book-description">{{ truncateText(book.description, 80) }}</p >
            <div class="recommend-reason">
              <span class="reason-label">推荐理由：</span>
              {{ book.recommendReason }}
            </div>
            
            <!-- 用户反馈 -->
            <div class="feedback-buttons">
              <button 
                class="like-btn" 
                @click.stop="handleLike(book.id)"
                :class="{ 'liked': book.liked }"
              >
                <i v-if="book.liked">❤️</i>
                <i v-else>🤍</i>
                {{ book.liked ? '已喜欢' : '喜欢' }}
              </button>
              <button 
                class="borrow-btn" 
                @click.stop="handleBorrow(book.id)"
              >
                <i>📚</i> 借阅
              </button>
              <button 
                class="dislike-btn" 
                @click.stop="handleDislike(book.id)"
              >
                <i>👎</i> 不感兴趣
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- 空状态 -->
      <div v-else class="empty-state">
        <div class="empty-icon">📚</div>
        <h3>暂无推荐</h3>
        <p>请先阅读一些图书，系统将为您提供个性化推荐</p >
        <router-link to="/books" class="explore-btn">
          去浏览图书 →
        </router-link>
      </div>

      <!-- 分页 -->
      <div v-if="filteredBooks.length > 0 && totalPages > 1" class="pagination">
        <button 
          class="page-btn" 
          :disabled="currentPage === 1"
          @click="prevPage"
        >
          &lt; 上一页
        </button>
        <span class="page-info">
          第 {{ currentPage }} 页 / 共 {{ totalPages }} 页
        </span>
        <button 
          class="page-btn" 
          :disabled="currentPage === totalPages"
          @click="nextPage"
        >
          下一页 &gt;
        </button>
      </div>
    </div>

    <!-- 推荐统计 -->
    <div class="recommend-stats">
      <div class="stat-card">
        <div class="stat-value">{{ recommendationStats.total }}</div>
        <div class="stat-label">总推荐次数</div>
      </div>
      <div class="stat-card">
        <div class="stat-value">{{ recommendationStats.liked }}</div>
        <div class="stat-label">您喜欢的图书</div>
      </div>
      <div class="stat-card">
        <div class="stat-value">{{ recommendationStats.borrowed }}</div>
        <div class="stat-label">已借阅图书</div>
      </div>
      <div class="stat-card">
        <div class="stat-value">{{ recommendationStats.matchRate }}%</div>
        <div class="stat-label">推荐匹配率</div>
      </div>
    </div>
  </div>
</template>
<script>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'

export default {
  name: 'RecommendView',
  
  setup() {
    const router = useRouter()
    
    // 当前选中的算法
    const currentAlgorithm = ref('collaborative')
    
    // 加载状态
    const loading = ref(false)
    
    // 当前页码
    const currentPage = ref(1)
    const pageSize = ref(8)
    
    // 推荐算法选项
    const algorithms = ref([
      {
        id: 'collaborative',
        name: '协同过滤',
        description: '基于相似用户的选择推荐'
      },
      {
        id: 'content',
        name: '内容相似',
        description: '基于您阅读过的图书内容'
      },
      {
        id: 'popular',
        name: '热门推荐',
        description: '当前最受欢迎的图书'
      },
      {
        id: 'personal',
        name: '个性化',
        description: '综合考虑您的多种偏好'
      }
    ])
    
    // 模拟推荐图书数据
    const recommendedBooks = ref([
      {
        id: 1,
        title: 'Vue.js设计与实现',
        author: '霍春阳',
        category: '前端开发',
        cover: 'https://picsum.photos/seed/book1/200/300',
        rating: 4.8,
        readCount: 1234,
        description: '深入剖析Vue.js框架设计原理，涵盖响应式系统、编译器、渲染器等核心模块的实现',
        recommendReason: '根据您阅读过的前端书籍推荐',
        isHot: true,
        liked: false
      },
      {
        id: 2,
        title: 'JavaScript高级程序设计',
        author: '尼古拉斯·泽卡斯',
        category: 'JavaScript',
        cover: 'https://picsum.photos/seed/book2/200/300',
        rating: 4.7,
        readCount: 2567,
        description: 'JavaScript经典著作，全面深入讲解JavaScript语言核心概念与高级特性',
        recommendReason: '与您借阅的前端书籍高度相关',
        isHot: true,
        liked: false
      },
      {
        id: 3,
        title: '算法导论',
        author: '托马斯·科尔曼',
        category: '算法',
        cover: 'https://picsum.photos/seed/book3/200/300',
        rating: 4.9,
        readCount: 1890,
        description: '算法领域的经典教材，全面系统地介绍算法设计与分析的方法',
        recommendReason: '根据您的专业背景推荐',
        isHot: false,
        liked: false
      },
      {
        id: 4,
        title: '深入浅出Node.js',
        author: '朴灵',
        category: '后端开发',
        cover: 'https://picsum.photos/seed/book4/200/300',
        rating: 4.6,
        readCount: 987,
        description: '从不同的视角介绍了Node.js的特点和实现原理，适合有一定基础的前后端开发人员阅读',
        recommendReason: '基于您的技术栈分析',
        isHot: true,
        liked: false
      },
      {
        id: 5,
        title: 'Python编程从入门到实践',
        author: 'Eric Matthes',
        category: 'Python',
        cover: 'https://picsum.photos/seed/book5/200/300',
        rating: 4.5,
        readCount: 3456,
        description: '针对所有层次的Python读者而作的Python入门书，通过实际项目教读者编程',
        recommendReason: '根据您的学习兴趣推荐',
        isHot: false,
        liked: false
      },
      {
        id: 6,
        title: '设计模式',
        author: '四人帮',
        category: '软件工程',
        cover: 'https://picsum.photos/seed/book6/200/300',
        rating: 4.8,
        readCount: 2345,
        description: '面向对象设计中最有价值的经验总结，描述了23种经典的设计模式',
        recommendReason: '与您的阅读历史匹配',
        isHot: true,
        liked: false
      },
      {
        id: 7,
        title: 'React实战',
        author: 'Alex Banks',
        category: '前端开发',
        cover: 'https://picsum.photos/seed/book7/200/300',
        rating: 4.4,
        readCount: 876,
        description: '全面介绍React技术栈，包括Redux、React Router等生态工具',
        recommendReason: '根据您的技术偏好推荐',
        isHot: false,
        liked: false
      },
      {
        id: 8,
        title: '数据库系统概念',
        author: 'Abraham Silberschatz',
        category: '数据库',
        cover: 'https://picsum.photos/seed/book8/200/300',
        rating: 4.7,
        readCount: 1567,
        description: '数据库领域的经典教材，系统介绍数据库的基本概念、原理和方法',
        recommendReason: '基于您的学习路径推荐',
        isHot: true,
        liked: false
      }
    ])
    
    // 推荐统计
    const recommendationStats = ref({
      total: 0,
      liked: 0,
      borrowed: 0,
      matchRate: 85
    })
    
    // 计算属性：过滤后的图书（根据算法）
    const filteredBooks = computed(() => {
      let books = [...recommendedBooks.value]
      
      // 根据不同算法筛选
      switch (currentAlgorithm.value) {
        case 'popular':
          books = books.filter(book => book.isHot)
          break
        case 'content':
          // 模拟内容相似度筛选
          books = books.filter(book => 
            ['前端开发', 'JavaScript', 'React'].includes(book.category)
          )
          break
        case 'personal':
          // 个性化推荐：结合多个因素
          books.sort((a, b) => {
            const scoreA = a.rating * 0.4 + a.readCount * 0.3 + (a.isHot ? 0.3 : 0)
            const scoreB = b.rating * 0.4 + b.readCount * 0.3 + (b.isHot ? 0.3 : 0)
            return scoreB - scoreA
          })
          break
        // collaborative 默认排序
        default:
          books.sort((a, b) => b.rating - a.rating)
      }
      
      return books
    })
    
    // 计算属性：总页数
    const totalPages = computed(() => {
      return Math.ceil(filteredBooks.value.length / pageSize.value)
    })
    
    // 计算属性：分页后的图书
    const paginatedBooks = computed(() => {
      const start = (currentPage.value - 1) * pageSize.value
      const end = start + pageSize.value
      return filteredBooks.value.slice(start, end)
    })
    
    // 方法：切换算法
    const switchAlgorithm = (algorithmId) => {
      currentAlgorithm.value = algorithmId
      currentPage.value = 1
      updateRecommendationStats()
    }
    
    // 方法：刷新推荐
    const refreshRecommendations = () => {
      loading.value = true
      
      // 模拟API请求延迟
      setTimeout(() => {
        // 这里实际应该调用API重新获取推荐
        // 现在只是重置分页
        currentPage.value = 1
        loading.value = false
        
        // 显示刷新成功提示
        showToast('推荐列表已刷新！')
      }, 1000)
    }
    
    // 方法：处理喜欢
    const handleLike = (bookId) => {
      const book = recommendedBooks.value.find(b => b.id === bookId)
      if (book) {
        book.liked = !book.liked
        updateRecommendationStats()
        showToast(book.liked ? '已添加到喜欢列表' : '已取消喜欢')
      }
    }
    
    // 方法：处理借阅
    const handleBorrow = (bookId) => {
      // 这里应该调用借阅API
      showToast('借阅请求已发送！')
      
      // 更新统计
      recommendationStats.value.borrowed++
      
      // 跳转到借阅记录页面
      setTimeout(() => {
        router.push('/borrow')
      }, 1500)
    }
    
    // 方法：处理不感兴趣
    const handleDislike = (bookId) => {
      const index = recommendedBooks.value.findIndex(b => b.id === bookId)
      if (index !== -1) {
        recommendedBooks.value.splice(index, 1)
        showToast('已移除推荐')
        updateRecommendationStats()
      }
    }
    
    // 方法：查看图书详情
    const viewBookDetail = (bookId) => {
      router.push(`/books/${bookId}`)
    }
    
    // 方法：更新推荐统计
    const updateRecommendationStats = () => {
      const likedBooks = recommendedBooks.value.filter(book => book.liked)
      recommendationStats.value.liked = likedBooks.length
      recommendationStats.value.total = recommendedBooks.value.length
    }
    
    // 方法：获取标签颜色
    const getTagColor = (category) => {
      const colorMap = {
        '前端开发': '#3498db',
        'JavaScript': '#f39c12',
        '算法': '#2ecc71',
        '后端开发': '#9b59b6',
        'Python': '#1abc9c',
        '软件工程': '#e74c3c',
        '数据库': '#34495e'
      }
      return colorMap[category] || '#95a5a6'
    }
    
    // 方法：文本截断
    const truncateText = (text, maxLength) => {
      if (text.length <= maxLength) return text
      return text.substring(0, maxLength) + '...'
    }
    
    // 方法：上一页
    const prevPage = () => {
      if (currentPage.value > 1) {
        currentPage.value--
        window.scrollTo({ top: 0, behavior: 'smooth' })
      }
    }
    
    // 方法：下一页
    const nextPage = () => {
      if (currentPage.value < totalPages.value) {
        currentPage.value++
        window.scrollTo({ top: 0, behavior: 'smooth' })
      }
    }
    
    // 方法：显示提示
    const showToast = (message) => {
      // 创建提示元素
      const toast = document.createElement('div')
      toast.className = 'toast-message'
      toast.textContent = message
      toast.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #2ecc71;
        color: white;
        padding: 12px 24px;
        border-radius: 8px;
        z-index: 1000;
        animation: slideIn 0.3s ease;
      `
      
      document.body.appendChild(toast)
      
      // 3秒后移除
      setTimeout(() => {
        toast.style.animation = 'slideOut 0.3s ease'
        setTimeout(() => {
          document.body.removeChild(toast)
        }, 300)
      }, 3000)
    }
    
    // 组件挂载时
    onMounted(() => {
      updateRecommendationStats()
    })
    
    return {
      currentAlgorithm,
      algorithms,
      recommendedBooks,
      filteredBooks,
      paginatedBooks,
      loading,
      currentPage,
      totalPages,
      recommendationStats,
      switchAlgorithm,
      refreshRecommendations,
      handleLike,
      handleBorrow,
      handleDislike,
      viewBookDetail,
      getTagColor,
      truncateText,
      prevPage,
      nextPage
    }
  }
}
</script>
<style scoped>
.recommend-page {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

/* 页面标题样式 */
.page-header {
  text-align: center;
  margin-bottom: 40px;
  padding: 30px 20px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 16px;
  color: white;
}

.page-header h1 {
  font-size: 2.5rem;
  margin-bottom: 10px;
  font-weight: bold;
}

.subtitle {
  font-size: 1.1rem;
  opacity: 0.9;
  margin: 0;
}

/* 算法选择器样式 */
.algorithm-selector {
  background: white;
  border-radius: 12px;
  padding: 24px;
  margin-bottom: 30px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
}

.algorithm-selector h3 {
  margin-bottom: 20px;
  color: #2d3748;
  font-size: 1.3rem;
}

.algorithm-tabs {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 12px;
}

.algo-tab {
  padding: 16px;
  background: #f7fafc;
  border: 2px solid #e2e8f0;
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.algo-tab:hover {
  background: #edf2f7;
  border-color: #cbd5e0;
  transform: translateY(-2px);
}

.algo-tab.active {
  background: #4299e1;
  border-color: #3182ce;
  color: white;
}

.algo-desc {
  font-size: 0.85rem;
  margin-top: 8px;
  opacity: 0.8;
}

.algo-tab.active .algo-desc {
  opacity: 0.9;
}

/* 推荐结果样式 */
.recommendation-results {
  background: white;
  border-radius: 12px;
  padding: 24px;
  margin-bottom: 30px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
}

.results-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 25px;
  flex-wrap: wrap;
  gap: 15px;
}

.results-header h2 {
  color: #2d3748;
  margin: 0;
}

.results-info {
  display: flex;
  align-items: center;
  gap: 20px;
}

.result-count {
  color: #718096;
  font-size: 0.95rem;
}

.refresh-btn {
  padding: 8px 16px;
  background: #48bb78;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 6px;
  transition: background 0.3s;
}

.refresh-btn:hover {
  background: #38a169;
}

.refresh-icon {
  font-size: 0.9rem;
}

/* 加载状态 */
.loading {
  text-align: center;
  padding: 60px 20px;
}

.loading-spinner {
  width: 50px;
  height: 50px;
  border: 3px solid #e2e8f0;
  border-top-color: #4299e1;
  border-radius: 50%;
  margin: 0 auto 20px;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* 图书网格样式 */
.books-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 24px;
  margin-bottom: 30px;
}

.book-card {
  background: white;
  border-radius: 12px;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.3s ease;
  border: 1px solid #e2e8f0;
  position: relative;
}

.book-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 24px rgba(0, 0, 0, 0.1);
  border-color: #cbd5e0;
}

.book-image {
  position: relative;
  height: 180px;
  overflow: hidden;
}

.book-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.book-card:hover .book-image img {
  transform: scale(1.05);
}

.book-tags {
  position: absolute;
  top: 12px;
  left: 12px;
  display: flex;
  gap: 6px;
}

.tag {
  padding: 4px 10px;
  border-radius: 20px;
  font-size: 0.75rem;
  color: white;
  font-weight: 500;
}

.tag.hot {
  background: #e53e3e;
}

.book-info {
  padding: 18px;
}

.book-title {
  font-size: 1.1rem;
  font-weight: 600;
  margin-bottom: 8px;
  color: #2d3748;
  line-height: 1.4;
}

.book-author {
  color: #718096;
  font-size: 0.9rem;
  margin-bottom: 12px;
}

.book-meta {
  display: flex;
  gap: 15px;
  margin-bottom: 12px;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 4px;
  color: #4a5568;
  font-size: 0.85rem;
}

.book-description {
  color: #4a5568;
  font-size: 0.9rem;
  line-height: 1.5;
  margin-bottom: 12px;
}

.recommend-reason {
  background: #f7fafc;
  padding: 10px;
  border-radius: 8px;
  margin-bottom: 15px;
  font-size: 0.85rem;
  color: #2d3748;
  border-left: 3px solid #4299e1;
}

.reason-label {
  font-weight: 600;
  color: #4299e1;
}

/* 反馈按钮样式 */
.feedback-buttons {
  display: flex;
  gap: 10px;
  margin-top: 15px;
}

.feedback-buttons button {
  flex: 1;
  padding: 8px 12px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  font-size: 0.85rem;
  transition: all 0.2s;
}

.like-btn {
  background: #fed7d7;
  color: #e53e3e;
}

.like-btn:hover {
  background: #feb2b2;
}

.like-btn.liked {
  background: #e53e3e;
  color: white;
}

.borrow-btn {
  background: #bee3f8;
  color: #3182ce;
}

.borrow-btn:hover {
  background: #90cdf4;
}

.dislike-btn {
  background: #e2e8f0;
  color: #4a5568;
}

.dislike-btn:hover {
  background: #cbd5e0;
}

/* 空状态样式 */
.empty-state {
  text-align: center;
  padding: 60px 20px;
}

.empty-icon {
  font-size: 4rem;
  margin-bottom: 20px;
}

.empty-state h3 {
  color: #2d3748;
  margin-bottom: 10px;
}

.empty-state p {
  color: #718096;
  margin-bottom: 25px;
}

.explore-btn {
  display: inline-block;
  padding: 12px 24px;
  background: #4299e1;
  color: white;
  text-decoration: none;
  border-radius: 8px;
  font-weight: 500;
  transition: background 0.3s;
}

.explore-btn:hover {
  background: #3182ce;
}

/* 分页样式 */
.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 20px;
  padding: 20px;
  border-top: 1px solid #e2e8f0;
  margin-top: 20px;
}

.page-btn {
  padding: 8px 16px;
  background: #f7fafc;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
}

.page-btn:hover:not(:disabled) {
  background: #edf2f7;
  border-color: #cbd5e0;
}

.page-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.page-info {
  color: #718096;
  font-size: 0.95rem;
}

/* 推荐统计样式 */
.recommend-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin-top: 30px;
}

.stat-card {
  background: white;
  padding: 24px;
  border-radius: 12px;
  text-align: center;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
  transition: transform 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-4px);
}

.stat-value {
  font-size: 2.5rem;
  font-weight: bold;
  color: #4299e1;
  margin-bottom: 8px;
}

.stat-label {
  color: #718096;
  font-size: 0.95rem;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .recommend-page {
    padding: 15px;
  }
  
  .page-header h1 {
    font-size: 2rem;
  }
  
  .algorithm-tabs {
    grid-template-columns: 1fr;
  }
  
  .books-grid {
    grid-template-columns: 1fr;
  }
  
  .results-header {
    flex-direction: column;
    align-items: stretch;
  }
  
  .recommend-stats {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .feedback-buttons {
    flex-wrap: wrap;
  }
  
  .feedback-buttons button {
    flex: none;
    min-width: calc(50% - 5px);
  }
}

@media (max-width: 480px) {
  .recommend-stats {
    grid-template-columns: 1fr;
  }
  
  .pagination {
    flex-direction: column;
    gap: 10px;
  }
  
  .feedback-buttons {
    flex-direction: column;
  }
  
  .feedback-buttons button {
    width: 100%;
  }
}

/* Toast动画 */
@keyframes slideIn {
  from {
    transform: translateX(100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

@keyframes slideOut {
  from {
    transform: translateX(0);
    opacity: 1;
  }
  to {
    transform: translateX(100%);
    opacity: 0;
  }
}
</style>