<template>
  <div class="community-page">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-content">
        <h1><span class="header-icon">👥</span> 学习社区</h1>
        <p class="subtitle">分享知识，交流经验，共同进步</p >
      </div>
      <button class="create-btn" @click="showCreateModal = true">
        <span class="btn-icon">✏️</span> 发表新帖
      </button>
    </div>

    <!-- 筛选控制区 -->
    <div class="filter-section">
      <div class="filter-controls">
        <div class="filter-item">
          <label>分类筛选：</label>
          <select v-model="selectedCategory" class="filter-select">
            <option value="">全部主题</option>
            <option value="technology">技术交流</option>
            <option value="study">学习经验</option>
            <option value="book">读书分享</option>
            <option value="question">问答求助</option>
            <option value="resource">资源分享</option>
          </select>
        </div>
        
        <div class="filter-item">
          <label>排序方式：</label>
          <select v-model="sortBy" class="filter-select">
            <option value="latest">最新发布</option>
            <option value="hottest">最热讨论</option>
            <option value="recommended">推荐阅读</option>
          </select>
        </div>
        
        <div class="search-box">
          <input 
            v-model="searchKeyword" 
            type="text" 
            placeholder="搜索帖子内容..."
            class="search-input"
          >
          <button class="search-btn">🔍</button>
        </div>
      </div>
    </div>

    <!-- 帖子列表 -->
    <div class="posts-container">
      <div v-if="loading" class="loading">加载中...</div>
      
      <div v-else-if="filteredPosts.length === 0" class="empty-state">
        <div class="empty-icon">📭</div>
        <h3>暂无相关帖子</h3>
        <p>成为第一个发帖的人吧！</p >
      </div>
      
      <div v-else class="posts-list">
        <div 
          v-for="post in paginatedPosts" 
          :key="post.id" 
          class="post-card"
        >
          <!-- 帖子头部 -->
          <div class="post-header">
            <div class="author-info">
              < img :src="post.author.avatar" class="author-avatar" alt="头像">
              <div class="author-details">
                <div class="author-name">{{ post.author.name }}</div>
                <div class="post-meta">
                  <span class="post-time">{{ formatTime(post.createdAt) }}</span>
                  <span class="post-category">{{ getCategoryLabel(post.category) }}</span>
                </div>
              </div>
            </div>
            <div class="post-stats">
              <span class="stat-item">👁️ {{ post.views }}</span>
              <span class="stat-item">💬 {{ post.comments }}</span>
              <span class="stat-item">👍 {{ post.likes }}</span>
            </div>
          </div>
          
          <!-- 帖子内容 -->
          <div class="post-content">
            <h3 class="post-title">{{ post.title }}</h3>
            <p class="post-excerpt">{{ post.content }}</p >
            
            <!-- 标签 -->
            <div v-if="post.tags && post.tags.length > 0" class="post-tags">
              <span 
                v-for="tag in post.tags" 
                :key="tag" 
                class="tag"
              >
                #{{ tag }}
              </span>
            </div>
            
            <!-- 图片预览 -->
            <div v-if="post.images && post.images.length > 0" class="post-images">
              < img 
                v-for="(img, index) in post.images.slice(0, 3)" 
                :key="index"
                :src="img" 
                :alt="'图片' + (index + 1)"
                class="post-image"
              >
              <div v-if="post.images.length > 3" class="more-images">
                +{{ post.images.length - 3 }}
              </div>
            </div>
          </div>
          
          <!-- 帖子操作栏 -->
          <div class="post-actions">
            <button 
              class="action-btn"
              :class="{ 'liked': post.liked }"
              @click="toggleLike(post)"
            >
              <span class="action-icon">{{ post.liked ? '❤️' : '🤍' }}</span>
              点赞 {{ post.likes }}
            </button>
            
            <button class="action-btn" @click="focusComment(post)">
              <span class="action-icon">💬</span>
              评论 {{ post.comments }}
            </button>
            
            <button 
              class="action-btn"
              :class="{ 'collected': post.collected }"
              @click="toggleCollect(post)"
            >
              <span class="action-icon">{{ post.collected ? '⭐' : '☆' }}</span>
              收藏 {{ post.collects }}
            </button>
            
            <button class="action-btn share-btn">
              <span class="action-icon">↗️</span>
              分享
            </button>
          </div>
          
          <!-- 评论区（折叠） -->
          <div v-if="post.showComments" class="comments-section">
            <div class="comment-input">
              <input 
                v-model="post.newComment" 
                type="text" 
                placeholder="写下你的评论..."
                class="comment-text"
                @keyup.enter="submitComment(post)"
              >
              <button class="comment-submit" @click="submitComment(post)">发送</button>
            </div>
          </div>
        </div>
      </div>
      
      <!-- 分页 -->
      <div v-if="filteredPosts.length > pageSize" class="pagination">
        <button 
          class="page-btn"
          :disabled="currentPage === 1"
          @click="currentPage--"
        >
          上一页
        </button>
        
        <span class="page-info">
          第 {{ currentPage }} 页 / 共 {{ totalPages }} 页
        </span>
        
        <button 
          class="page-btn"
          :disabled="currentPage >= totalPages"
          @click="currentPage++"
        >
          下一页
        </button>
      </div>
    </div>

    <!-- 发帖模态框 -->
    <div v-if="showCreateModal" class="modal-overlay">
      <div class="modal-content">
        <div class="modal-header">
          <h3>发表新帖子</h3>
          <button class="close-btn" @click="showCreateModal = false">×</button>
        </div>
        
        <div class="modal-body">
          <div class="form-group">
            <label>标题：</label>
            <input 
              v-model="newPost.title" 
              type="text" 
              placeholder="请输入帖子标题"
              class="form-input"
              maxlength="100"
            >
            <div class="char-count">{{ newPost.title.length }}/100</div>
          </div>
          
          <div class="form-group">
            <label>分类：</label>
            <select v-model="newPost.category" class="form-select">
              <option value="">请选择分类</option>
              <option value="technology">技术交流</option>
              <option value="study">学习经验</option>
              <option value="book">读书分享</option>
              <option value="question">问答求助</option>
              <option value="resource">资源分享</option>
            </select>
          </div>
          
          <div class="form-group">
            <label>内容：</label>
            <textarea 
              v-model="newPost.content" 
              placeholder="写下你的想法..."
              class="form-textarea"
              rows="5"
            ></textarea>
          </div>
          
          <div class="form-group">
            <label>标签（空格分隔）：</label>
            <input 
              v-model="tagInput" 
              type="text" 
              placeholder="如：Vue 学习 算法"
              class="form-input"
              @keyup.enter="addTag"
            >
            <div class="tags-container">
              <span 
                v-for="tag in newPost.tags" 
                :key="tag" 
                class="tag-badge"
              >
                {{ tag }}
                <button @click="removeTag(tag)">×</button>
              </span>
            </div>
          </div>
        </div>
        
        <div class="modal-footer">
          <button class="btn btn-secondary" @click="showCreateModal = false">
            取消
          </button>
          <button 
            class="btn btn-primary" 
            :disabled="posting"
            @click="createPost"
          >
            <span v-if="posting">发布中...</span>
            <span v-else>发布帖子</span>
          </button>
        </div>
      </div>
    </div>

    <!-- 侧边栏（热门话题） -->
    <div class="sidebar">
      <div class="sidebar-card">
        <h3>🔥 热门话题</h3>
        <div class="topics-list">
          <div 
            v-for="topic in hotTopics" 
            :key="topic.id" 
            class="topic-item"
          >
            <span class="topic-name">#{{ topic.name }}</span>
            <span class="topic-count">{{ topic.count }} 讨论</span>
          </div>
        </div>
      </div>
      
      <div class="sidebar-card">
        <h3>🏆 活跃用户</h3>
        <div class="users-list">
          <div 
            v-for="user in activeUsers" 
            :key="user.id" 
            class="user-item"
          >
            < img :src="user.avatar" class="user-avatar">
            <div class="user-info">
              <div class="user-name">{{ user.name }}</div>
              <div class="user-stats">
                <span>{{ user.posts }} 帖子</span>
                <span>{{ user.likes }} 点赞</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script>
import { ref, computed, onMounted } from 'vue'

export default {
  name: 'CommunityView',
  
  setup() {
    // ========== 响应式数据 ==========
    
    // 帖子列表
    const posts = ref([
      {
        id: 1,
        title: 'Vue 3.4 新特性深度解析',
        content: '最近研究了Vue 3.4的新特性，特别是defineModel和性能优化方面的改进，对开发效率提升很大。',
        author: {
          id: 1,
          name: '前端探索者',
          avatar: 'https://picsum.photos/seed/user1/50/50'
        },
        category: 'technology',
        views: 1250,
        comments: 42,
        likes: 89,
        collects: 36,
        liked: false,
        collected: false,
        images: ['https://picsum.photos/seed/post1/300/200'],
        tags: ['Vue', '前端', 'JavaScript'],
        createdAt: '2024-12-20 10:30:00'
      },
      {
        id: 2,
        title: '高效学习算法的方法分享',
        content: '分享一下我学习算法的经验：从基础数据结构开始，坚持每日一题，参加线上比赛，多看优质题解。',
        author: {
          id: 2,
          name: '算法爱好者',
          avatar: 'https://picsum.photos/seed/user2/50/50'
        },
        category: 'study',
        views: 890,
        comments: 28,
        likes: 64,
        collects: 22,
        liked: true,
        collected: false,
        images: [],
        tags: ['算法', '学习', '刷题'],
        createdAt: '2024-12-19 14:20:00'
      },
      {
        id: 3,
        title: '推荐几本改变思维的好书',
        content: '《思考，快与慢》、《金字塔原理》、《刻意练习》这几本书对我的思维方式产生了深远影响。',
        author: {
          id: 3,
          name: '读书达人',
          avatar: 'https://picsum.photos/seed/user3/50/50'
        },
        category: 'book',
        views: 720,
        comments: 35,
        likes: 78,
        collects: 31,
        liked: false,
        collected: true,
        images: ['https://picsum.photos/seed/post3/300/200'],
        tags: ['读书', '思维', '成长'],
        createdAt: '2024-12-18 09:15:00'
      },
      {
        id: 4,
        title: 'Node.js性能调优实战',
        content: '在生产环境中遇到的Node.js性能问题及解决方案，包括内存泄漏排查、CPU优化等。',
        author: {
          id: 4,
          name: '后端架构师',
          avatar: 'https://picsum.photos/seed/user4/50/50'
        },
        category: 'technology',
        views: 980,
        comments: 31,
        likes: 56,
        collects: 25,
        liked: false,
        collected: false,
        images: [
          'https://picsum.photos/seed/post4/300/200',
          'https://picsum.photos/seed/post4b/300/200'
        ],
        tags: ['Node.js', '性能', '后端'],
        createdAt: '2024-12-17 16:45:00'
      },
      {
        id: 5,
        title: '如何做好学习笔记？',
        content: '分享我的电子笔记方法：使用Obsidian进行知识管理，建立双向链接，定期复习整理。',
        author: {
          id: 5,
          name: '学习博主',
          avatar: 'https://picsum.photos/seed/user5/50/50'
        },
        category: 'study',
        views: 640,
        comments: 24,
        likes: 48,
        collects: 19,
        liked: true,
        collected: false,
        images: [],
        tags: ['笔记', '学习', '效率'],
        createdAt: '2024-12-16 11:10:00'
      }
    ])

    // 筛选和搜索
    const selectedCategory = ref('')
    const sortBy = ref('latest')
    const searchKeyword = ref('')
    const loading = ref(false)

    // 分页
    const currentPage = ref(1)
    const pageSize = ref(5)

    // 发帖表单
    const newPost = ref({
      title: '',
      category: '',
      content: '',
      tags: [],
      images: []
    })
    const tagInput = ref('')
    const posting = ref(false)
    const showCreateModal = ref(false)

    // 侧边栏数据
    const hotTopics = ref([
      { id: 1, name: 'Vue3', count: 156 },
      { id: 2, name: '算法', count: 128 },
      { id: 3, name: '读书笔记', count: 94 },
      { id: 4, name: '学习技巧', count: 87 },
      { id: 5, name: '前端', count: 76 }
    ])

    const activeUsers = ref([
      { 
        id: 1, 
        name: '技术达人', 
        avatar: 'https://picsum.photos/seed/active1/40/40', 
        posts: 45, 
        likes: 210 
      },
      { 
        id: 2, 
        name: '学习先锋', 
        avatar: 'https://picsum.photos/seed/active2/40/40', 
        posts: 38, 
        likes: 187 
      },
      { 
        id: 3, 
        name: '读书家', 
        avatar: 'https://picsum.photos/seed/active3/40/40', 
        posts: 32, 
        likes: 165 
      },
      { 
        id: 4, 
        name: '分享者', 
        avatar: 'https://picsum.photos/seed/active4/40/40', 
        posts: 29, 
        likes: 142 
      },
      { 
        id: 5, 
        name: '热心助人', 
        avatar: 'https://picsum.photos/seed/active5/40/40', 
        posts: 26, 
        likes: 128 
      }
    ])

    // ========== 计算属性 ==========
    
    // 核心计算属性：过滤和排序帖子
    const filteredPosts = computed(() => {
      let filtered = [...posts.value]
      
      // 1. 按分类筛选
      if (selectedCategory.value) {
        filtered = filtered.filter(post => post.category === selectedCategory.value)
      }
      
      // 2. 按关键词搜索
      if (searchKeyword.value) {
        const keyword = searchKeyword.value.toLowerCase()
        filtered = filtered.filter(post => 
          post.title.toLowerCase().includes(keyword) || 
          post.content.toLowerCase().includes(keyword) ||
          (post.tags && post.tags.some(tag => tag.toLowerCase().includes(keyword)))
        )
      }
      
      // 3. 排序
      switch (sortBy.value) {
        case 'latest':
          filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
          break
        case 'hottest':
          filtered.sort((a, b) => {
            // 热度评分 = 浏览量*0.3 + 评论数*0.4 + 点赞数*0.3
            const scoreA = a.views * 0.3 + a.comments * 0.4 + a.likes * 0.3
            const scoreB = b.views * 0.3 + b.comments * 0.4 + b.likes * 0.3
            return scoreB - scoreA
          })
          break
        case 'recommended':
          filtered.sort((a, b) => {
            // 推荐评分 = 综合互动数据
            const scoreA = a.views * 0.2 + a.comments * 0.3 + a.likes * 0.3 + a.collects * 0.2
            const scoreB = b.views * 0.2 + b.comments * 0.3 + b.likes * 0.3 + b.collects * 0.2
            return scoreB - scoreA
          })
          break
      }
      
      return filtered
    })

    // 分页相关计算属性
    const totalPages = computed(() => {
      return Math.ceil(filteredPosts.value.length / pageSize.value)
    })

    const paginatedPosts = computed(() => {
      const start = (currentPage.value - 1) * pageSize.value
      const end = start + pageSize.value
      return filteredPosts.value.slice(start, end)
    })

    // ========== 方法函数 ==========
    
    // 格式化时间显示
    const formatTime = (timeStr) => {
      const date = new Date(timeStr)
      const now = new Date()
      const diff = now - date
      
      // 1分钟内
      if (diff < 60000) return '刚刚'
      // 1小时内
      if (diff < 3600000) return `${Math.floor(diff / 60000)}分钟前`
      // 1天内
      if (diff < 86400000) return `${Math.floor(diff / 3600000)}小时前`
      // 1周内
      if (diff < 604800000) return `${Math.floor(diff / 86400000)}天前`
      
      // 超过1周显示具体日期
      return date.toLocaleDateString('zh-CN', { 
        month: 'short', 
        day: 'numeric' 
      })
    }

    // 获取分类标签
    const getCategoryLabel = (category) => {
      const labels = {
        technology: '技术交流',
        study: '学习经验',
        book: '读书分享',
        question: '问答求助',
        resource: '资源分享'
      }
      return labels[category] || '其他'
    }

    // 帖子操作
    const toggleLike = (post) => {
      post.liked = !post.liked
      post.likes += post.liked ? 1 : -1
    }

    const toggleCollect = (post) => {
      post.collected = !post.collected
      post.collects += post.collected ? 1 : -1
    }

    const focusComment = (post) => {
      // 显示评论输入框
      post.showComments = !post.showComments
    }

    const submitComment = (post) => {
      if (post.newComment && post.newComment.trim()) {
        post.comments++
        post.newComment = ''
        alert('评论发布成功！')
      }
    }

    // 发帖相关
    const addTag = () => {
      if (tagInput.value.trim()) {
        const tags = tagInput.value.split(' ').filter(tag => tag.trim())
        newPost.value.tags = [...new Set([...newPost.value.tags, ...tags])]
        tagInput.value = ''
      }
    }

    const removeTag = (tagToRemove) => {
      newPost.value.tags = newPost.value.tags.filter(tag => tag !== tagToRemove)
    }

    const createPost = () => {
      // 简单验证
      if (!newPost.value.title.trim()) {
        alert('请输入帖子标题')
        return
      }
      if (!newPost.value.category) {
        alert('请选择分类')
        return
      }
      if (!newPost.value.content.trim()) {
        alert('请输入帖子内容')
        return
      }

      posting.value = true
      
      // 模拟网络请求延迟
      setTimeout(() => {
        const newPostObj = {
          id: posts.value.length + 1,
          title: newPost.value.title,
          content: newPost.value.content,
          author: {
            id: 6,
            name: '当前用户',
            avatar: 'https://picsum.photos/seed/current/50/50'
          },
          category: newPost.value.category,
          views: 0,
          comments: 0,
          likes: 0,
          collects: 0,
          liked: false,
          collected: false,
          images: newPost.value.images,
          tags: newPost.value.tags,
          createdAt: new Date().toISOString()
        }
        
        // 添加到帖子列表开头
        posts.value.unshift(newPostObj)
        
        // 重置表单
        newPost.value = {
          title: '',
          category: '',
          content: '',
          tags: [],
          images: []
        }
        
        showCreateModal.value = false
        posting.value = false
        alert('帖子发布成功！')
      }, 1000)
    }

    // 组件挂载
    onMounted(() => {
      console.log('学习社区页面已加载')
    })

    // ========== 返回所有模板使用的数据和方法 ==========
    return {
      // 数据
      posts,
      selectedCategory,
      sortBy,
      searchKeyword,
      loading,
      currentPage,
      pageSize,
      newPost,
      tagInput,
      posting,
      showCreateModal,
      hotTopics,
      activeUsers,
      
      // 计算属性
      filteredPosts,
      totalPages,
      paginatedPosts,
      
      // 方法
      formatTime,
      getCategoryLabel,
      toggleLike,
      toggleCollect,
      focusComment,
      submitComment,
      addTag,
      removeTag,
      createPost
    }
  }
}
</script>
<style scoped>
/* ========== 基础布局 ========== */
.community-page {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
  display: grid;
  grid-template-columns: 1fr 300px;
  gap: 30px;
  min-height: 100vh;
}

/* ========== 页面头部 ========== */
.page-header {
  grid-column: 1 / -1;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 16px;
  padding: 30px;
  color: white;
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.header-content h1 {
  font-size: 32px;
  margin: 0;
  display: flex;
  align-items: center;
  gap: 15px;
}

.header-icon {
  font-size: 36px;
  display: inline-block;
  animation: bounce 2s infinite;
}

.subtitle {
  font-size: 16px;
  opacity: 0.9;
  margin-top: 8px;
  margin-bottom: 0;
}

.create-btn {
  background: rgba(255, 255, 255, 0.9);
  color: #764ba2;
  border: none;
  padding: 14px 28px;
  border-radius: 12px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 10px;
  transition: all 0.3s;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
}

.create-btn:hover {
  background: white;
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.15);
}

.btn-icon {
  font-size: 20px;
}

/* ========== 筛选区域 ========== */
.filter-section {
  grid-column: 1 / 2;
  background: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  margin-bottom: 20px;
}

.filter-controls {
  display: flex;
  gap: 20px;
  align-items: center;
  flex-wrap: wrap;
}

.filter-item {
  display: flex;
  align-items: center;
  gap: 10px;
}

.filter-item label {
  font-weight: 600;
  color: #333;
  white-space: nowrap;
}

.filter-select {
  padding: 10px 16px;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  font-size: 14px;
  background: white;
  cursor: pointer;
  transition: all 0.3s;
  min-width: 140px;
}

.filter-select:hover {
  border-color: #764ba2;
}

.filter-select:focus {
  outline: none;
  border-color: #764ba2;
  box-shadow: 0 0 0 3px rgba(118, 75, 162, 0.1);
}

/* ========== 搜索框 ========== */
.search-box {
  flex: 1;
  min-width: 200px;
  display: flex;
  margin-left: auto;
}

.search-input {
  flex: 1;
  padding: 10px 16px;
  border: 2px solid #e0e0e0;
  border-right: none;
  border-radius: 8px 0 0 8px;
  font-size: 14px;
  transition: all 0.3s;
}

.search-input:focus {
  outline: none;
  border-color: #764ba2;
}

.search-btn {
  padding: 10px 24px;
  background: #764ba2;
  color: white;
  border: none;
  border-radius: 0 8px 8px 0;
  cursor: pointer;
  font-size: 16px;
  transition: all 0.3s;
}

.search-btn:hover {
  background: #5c3d84;
}

/* ========== 帖子列表 ========== */
.posts-container {
  grid-column: 1 / 2;
}

.posts-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

/* ========== 帖子卡片 ========== */
.post-card {
  background: white;
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
  transition: all 0.3s;
  border: 1px solid #f0f0f0;
}

.post-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
  border-color: #e0e0e0;
}

/* 帖子头部 */
.post-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 20px;
  padding-bottom: 20px;
  border-bottom: 1px solid #f5f5f5;
}

.author-info {
  display: flex;
  align-items: center;
  gap: 15px;
}

.author-avatar {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  object-fit: cover;
  border: 3px solid #f0f0f0;
}

.author-details {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.author-name {
  font-weight: 600;
  color: #333;
  font-size: 16px;
}

.post-meta {
  display: flex;
  gap: 12px;
  font-size: 13px;
  color: #666;
}

.post-time {
  background: #f8f9fa;
  padding: 4px 10px;
  border-radius: 20px;
}

.post-category {
  background: #e8f4ff;
  color: #1890ff;
  padding: 4px 10px;
  border-radius: 20px;
  font-weight: 500;
}

.post-stats {
  display: flex;
  gap: 20px;
  color: #666;
  font-size: 14px;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 6px;
}

/* 帖子内容 */
.post-content {
  margin-bottom: 20px;
}

.post-title {
  font-size: 20px;
  font-weight: 700;
  color: #1a1a1a;
  margin: 0 0 15px 0;
  line-height: 1.4;
}

.post-excerpt {
  color: #444;
  line-height: 1.7;
  margin-bottom: 15px;
  font-size: 15px;
}

.post-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 15px;
}

.tag {
  background: #f0f2f5;
  color: #595959;
  padding: 6px 14px;
  border-radius: 20px;
  font-size: 13px;
  transition: all 0.3s;
}

.tag:hover {
  background: #e6f7ff;
  color: #1890ff;
}

/* 帖子图片 */
.post-images {
  display: flex;
  gap: 10px;
  margin-top: 15px;
  position: relative;
}

.post-image {
  width: 120px;
  height: 120px;
  object-fit: cover;
  border-radius: 12px;
  cursor: pointer;
  transition: transform 0.3s;
}

.post-image:hover {
  transform: scale(1.05);
}

.more-images {
  width: 120px;
  height: 120px;
  background: rgba(0, 0, 0, 0.5);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 12px;
  font-weight: bold;
  font-size: 18px;
  cursor: pointer;
}

/* ========== 帖子操作栏 ========== */
.post-actions {
  display: flex;
  gap: 15px;
  padding-top: 20px;
  border-top: 1px solid #f5f5f5;
}

.action-btn {
  flex: 1;
  padding: 12px;
  background: #f8f9fa;
  border: none;
  border-radius: 10px;
  color: #666;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: all 0.3s;
}

.action-btn:hover {
  background: #e9ecef;
  color: #333;
}

.action-btn.liked {
  background: #fff0f0;
  color: #f5222d;
}

.action-btn.collected {
  background: #fff7e6;
  color: #fa8c16;
}

.share-btn {
  max-width: 100px;
}

.action-icon {
  font-size: 18px;
}

/* ========== 评论区 ========== */
.comments-section {
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid #f0f0f0;
}

.comment-input {
  display: flex;
  gap: 10px;
}

.comment-text {
  flex: 1;
  padding: 12px 16px;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  font-size: 14px;
}

.comment-text:focus {
  outline: none;
  border-color: #764ba2;
}

.comment-submit {
  padding: 12px 24px;
  background: #764ba2;
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
}

.comment-submit:hover {
  background: #5c3d84;
}

/* ========== 分页 ========== */
.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 30px;
  margin-top: 40px;
  padding: 20px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.page-btn {
  padding: 10px 24px;
  background: #764ba2;
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 600;
  transition: all 0.3s;
  min-width: 100px;
}

.page-btn:hover:not(:disabled) {
  background: #5c3d84;
  transform: translateY(-2px);
}

.page-btn:disabled {
  background: #cccccc;
  cursor: not-allowed;
  transform: none;
}

.page-info {
  color: #666;
  font-weight: 600;
}

/* ========== 侧边栏 ========== */
.sidebar {
  grid-column: 2 / 3;
  position: sticky;
  top: 20px;
  height: fit-content;
}

.sidebar-card {
  background: white;
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
  margin-bottom: 20px;
}

.sidebar-card h3 {
  font-size: 18px;
  color: #1a1a1a;
  margin: 0 0 20px 0;
  display: flex;
  align-items: center;
  gap: 10px;
}

/* 热门话题 */
.topics-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.topic-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  border-radius: 10px;
  transition: all 0.3s;
  cursor: pointer;
}

.topic-item:hover {
  background: #f8f9fa;
  transform: translateX(5px);
}

.topic-name {
  font-weight: 600;
  color: #333;
  font-size: 15px;
}

.topic-count {
  color: #666;
  font-size: 13px;
  background: #f0f0f0;
  padding: 4px 10px;
  border-radius: 12px;
}

/* 活跃用户 */
.users-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.user-item {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 10px;
  border-radius: 10px;
  transition: all 0.3s;
  cursor: pointer;
}

.user-item:hover {
  background: #f8f9fa;
}

.user-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  object-fit: cover;
}

.user-info {
  flex: 1;
}

.user-name {
  font-weight: 600;
  color: #333;
  font-size: 14px;
  margin-bottom: 4px;
}

.user-stats {
  display: flex;
  gap: 12px;
  font-size: 12px;
  color: #666;
}

/* ========== 模态框 ========== */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  animation: fadeIn 0.3s ease;
}

.modal-content {
  background: white;
  border-radius: 20px;
  width: 90%;
  max-width: 600px;
  max-height: 90vh;
  overflow-y: auto;
  animation: slideUp 0.3s ease;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24px 30px;
  border-bottom: 1px solid #f0f0f0;
}

.modal-header h3 {
  font-size: 24px;
  margin: 0;
  color: #1a1a1a;
}

.close-btn {
  background: none;
  border: none;
  font-size: 30px;
  color: #999;
  cursor: pointer;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  transition: all 0.3s;
}

.close-btn:hover {
  background: #f5f5f5;
  color: #333;
}

.modal-body {
  padding: 30px;
}

/* 表单样式 */
.form-group {
  margin-bottom: 24px;
}

.form-group label {
  display: block;
  font-weight: 600;
  color: #333;
  margin-bottom: 10px;
  font-size: 15px;
}

.form-input,
.form-select,
.form-textarea {
  width: 100%;
  padding: 14px 18px;
  border: 2px solid #e0e0e0;
  border-radius: 10px;
  font-size: 15px;
  transition: all 0.3s;
  background: white;
}

.form-input:focus,
.form-select:focus,
.form-textarea:focus {
  outline: none;
  border-color: #764ba2;
  box-shadow: 0 0 0 3px rgba(118, 75, 162, 0.1);
}

.form-textarea {
  resize: vertical;
  min-height: 120px;
  font-family: inherit;
}

.char-count {
  text-align: right;
  font-size: 13px;
  color: #999;
  margin-top: 6px;
}

.tags-container {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 10px;
}

.tag-badge {
  background: #e6f7ff;
  color: #1890ff;
  padding: 8px 16px;
  border-radius: 20px;
  font-size: 14px;
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.tag-badge button {
  background: none;
  border: none;
  color: #1890ff;
  cursor: pointer;
  font-size: 16px;
  padding: 0;
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
}

.tag-badge button:hover {
  background: #1890ff;
  color: white;
}

.modal-footer {
  padding: 24px 30px;
  border-top: 1px solid #f0f0f0;
  display: flex;
  justify-content: flex-end;
  gap: 15px;
}

.btn {
  padding: 12px 32px;
  border: none;
  border-radius: 10px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
}

.btn-secondary {
  background: #f0f0f0;
  color: #666;
}

.btn-secondary:hover {
  background: #e0e0e0;
}

.btn-primary {
  background: #764ba2;
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background: #5c3d84;
  transform: translateY(-2px);
}

.btn-primary:disabled {
  background: #cccccc;
  cursor: not-allowed;
  transform: none;
}

/* ========== 加载和空状态 ========== */
.loading {
  text-align: center;
  padding: 60px;
  font-size: 18px;
  color: #666;
  background: white;
  border-radius: 16px;
}

.empty-state {
  text-align: center;
  padding: 60px 20px;
  background: white;
  border-radius: 16px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
}

.empty-icon {
  font-size: 60px;
  margin-bottom: 20px;
  opacity: 0.6;
}

.empty-state h3 {
  font-size: 22px;
  color: #333;
  margin-bottom: 10px;
}

.empty-state p {
  color: #666;
  font-size: 16px;
}

/* ========== 动画 ========== */
@keyframes bounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-10px); }
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes slideUp {
  from { 
    opacity: 0;
    transform: translateY(30px);
  }
  to { 
    opacity: 1;
    transform: translateY(0);
  }
}

/* ========== 响应式设计 ========== */
@media (max-width: 1024px) {
  .community-page {
    grid-template-columns: 1fr;
    gap: 20px;
  }
  
  .sidebar {
    grid-column: 1 / -1;
    position: static;
  }
  
  .sidebar-card {
    margin-bottom: 15px;
  }
}

@media (max-width: 768px) {
  .community-page {
    padding: 15px;
  }
  
  .page-header {
    flex-direction: column;
    text-align: center;
    gap: 20px;
    padding: 20px;
  }
  
  .filter-controls {
    flex-direction: column;
    align-items: stretch;
  }
  
  .filter-item {
    flex-direction: column;
    align-items: stretch;
  }
  
  .filter-select {
    min-width: 100%;
  }
  
  .search-box {
    margin-left: 0;
    width: 100%;
  }
  
  .post-header {
    flex-direction: column;
    gap: 15px;
  }
  
  .post-stats {
    width: 100%;
    justify-content: space-around;
  }
  
  .post-actions {
    flex-wrap: wrap;
  }
  
  .action-btn {
    min-width: calc(50% - 8px);
  }
  
  .share-btn {
    min-width: 100%;
    margin-top: 10px;
  }
  
  .pagination {
    flex-direction: column;
    gap: 15px;
  }
  
  .page-btn {
    min-width: 120px;
  }
  
  .modal-content {
    width: 95%;
  }
}

@media (max-width: 480px) {
  .page-header h1 {
    font-size: 24px;
  }
  
  .create-btn {
    padding: 12px 20px;
    font-size: 14px;
  }
  
  .post-card {
    padding: 20px;
  }
  
  .author-info {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .action-btn {
    min-width: 100%;
  }
  
  .btn {
    padding: 10px 20px;
    font-size: 14px;
  }
}
</style>