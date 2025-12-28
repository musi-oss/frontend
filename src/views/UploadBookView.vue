<template>
  <div class="upload-page">
    <!-- 页面标题 -->
    <div class="page-header">
      <h1>📤 上传图书</h1>
      <p class="subtitle">分享您的图书，丰富我们的知识库</p >
    </div>

    <!-- 上传表单 -->
    <div class="upload-container">
      <form @submit.prevent="handleSubmit" class="upload-form">
        <!-- 基础信息 -->
        <div class="form-section">
          <h3 class="section-title">
            <span class="step-number">1</span>
            图书基本信息
          </h3>
          
          <div class="form-grid">
            <!-- 图书名称 -->
            <div class="form-group">
              <label for="bookTitle" class="required">
                <i class="icon">📖</i> 图书名称
              </label>
              <input
                type="text"
                id="bookTitle"
                v-model="form.title"
                placeholder="请输入图书名称"
                required
                :class="{ 'error': errors.title }"
              />
              <div v-if="errors.title" class="error-message">
                {{ errors.title }}
              </div>
            </div>

            <!-- 作者 -->
            <div class="form-group">
              <label for="bookAuthor" class="required">
                <i class="icon">✍️</i> 作者
              </label>
              <input
                type="text"
                id="bookAuthor"
                v-model="form.author"
                placeholder="请输入作者姓名"
                required
                :class="{ 'error': errors.author }"
              />
            </div>

            <!-- ISBN -->
            <div class="form-group">
              <label for="bookISBN">
                <i class="icon">🔢</i> ISBN号
              </label>
              <input
                type="text"
                id="bookISBN"
                v-model="form.isbn"
                placeholder="例如：978-7-302-12345-6"
              />
            </div>

            <!-- 出版社 -->
            <div class="form-group">
              <label for="bookPublisher">
                <i class="icon">🏢</i> 出版社
              </label>
              <input
                type="text"
                id="bookPublisher"
                v-model="form.publisher"
                placeholder="请输入出版社名称"
              />
            </div>
          </div>
        </div>

        <!-- 分类和描述 -->
        <div class="form-section">
          <h3 class="section-title">
            <span class="step-number">2</span>
            分类与描述
          </h3>
          
          <div class="form-grid">
            <!-- 分类 -->
            <div class="form-group">
              <label for="bookCategory" class="required">
                <i class="icon">🏷️</i> 图书分类
              </label>
              <select
                id="bookCategory"
                v-model="form.category"
                required
                :class="{ 'error': errors.category }"
              >
                <option value="" disabled>请选择分类</option>
                <option v-for="cat in categories" :key="cat.value" :value="cat.value">
                  {{ cat.label }}
                </option>
              </select>
            </div>

            <!-- 语言 -->
            <div class="form-group">
              <label for="bookLanguage">
                <i class="icon">🌐</i> 语言
              </label>
              <select id="bookLanguage" v-model="form.language">
                <option value="zh">中文</option>
                <option value="en">英文</option>
                <option value="jp">日文</option>
                <option value="other">其他</option>
              </select>
            </div>

            <!-- 页数 -->
            <div class="form-group">
              <label for="bookPages">
                <i class="icon">📄</i> 页数
              </label>
              <input
                type="number"
                id="bookPages"
                v-model="form.pages"
                placeholder="请输入页数"
                min="1"
              />
            </div>

            <!-- 出版年份 -->
            <div class="form-group">
              <label for="bookYear">
                <i class="icon">📅</i> 出版年份
              </label>
              <input
                type="number"
                id="bookYear"
                v-model="form.year"
                placeholder="例如：2024"
                min="1900"
                :max="new Date().getFullYear()"
              />
            </div>
          </div>

          <!-- 图书描述 -->
          <div class="form-group">
            <label for="bookDescription" class="required">
              <i class="icon">📝</i> 图书描述
            </label>
            <textarea
              id="bookDescription"
              v-model="form.description"
              placeholder="请输入图书简介，建议200字以内..."
              rows="4"
              required
              :class="{ 'error': errors.description }"
            ></textarea>
            <div class="char-count">
              {{ form.description.length }}/500
            </div>
          </div>
        </div>

        <!-- 图片上传 -->
        <div class="form-section">
          <h3 class="section-title">
            <span class="step-number">3</span>
            图书封面
          </h3>
          
          <div class="upload-area">
            <!-- 预览 -->
            <div v-if="previewUrl" class="preview-container">
              < img :src="previewUrl" alt="图书封面预览" class="preview-image" />
              <button type="button" class="remove-btn" @click="removeImage">
                <i class="remove-icon">×</i>
              </button>
            </div>

            <!-- 上传区域 -->
            <div
              v-else
              class="upload-dropzone"
              :class="{ 'dragover': isDragging }"
              @dragover.prevent="handleDragOver"
              @dragleave="handleDragLeave"
              @drop.prevent="handleDrop"
              @click="triggerFileInput"
            >
              <input
                type="file"
                ref="fileInput"
                accept="image/*"
                @change="handleFileSelect"
                hidden
              />
              <div class="upload-icon">📷</div>
              <p class="upload-text">点击或拖拽上传图片</p >
              <p class="upload-hint">支持 JPG、PNG 格式，最大 5MB</p >
            </div>

            <!-- 上传进度 -->
            <div v-if="uploading" class="upload-progress">
              <div class="progress-bar">
                <div
                  class="progress-fill"
                  :style="{ width: uploadProgress + '%' }"
                ></div>
              </div>
              <div class="progress-text">
                上传中... {{ uploadProgress }}%
              </div>
            </div>
          </div>
        </div>

        <!-- 高级选项（可折叠） -->
        <div class="form-section">
          <div class="advanced-header" @click="toggleAdvanced">
            <h3 class="section-title">
              <span class="step-number">4</span>
              高级选项
              <span class="toggle-icon">
                {{ showAdvanced ? '▼' : '▶' }}
              </span>
            </h3>
          </div>

          <div v-if="showAdvanced" class="advanced-content">
            <div class="form-grid">
              <!-- 借阅规则 -->
              <div class="form-group">
                <label for="borrowDays">
                  <i class="icon">⏰</i> 借阅天数
                </label>
                <select id="borrowDays" v-model="form.borrowDays">
                  <option value="7">7天</option>
                  <option value="14" selected>14天</option>
                  <option value="30">30天</option>
                  <option value="60">60天</option>
                </select>
              </div>

              <!-- 是否可借阅 -->
              <div class="form-group">
                <label class="checkbox-label">
                  <input type="checkbox" v-model="form.available" />
                  <span class="checkbox-text">允许借阅</span>
                </label>
              </div>

              <!-- 是否热门 -->
              <div class="form-group">
                <label class="checkbox-label">
                  <input type="checkbox" v-model="form.isHot" />
                  <span class="checkbox-text">设为热门图书</span>
                </label>
              </div>

              <!-- 推荐理由 -->
              <div class="form-group full-width">
                <label for="recommendReason">
                  <i class="icon">💡</i> 推荐理由
                </label>
                <input
                  type="text"
                  id="recommendReason"
                  v-model="form.recommendReason"
                  placeholder="为什么推荐这本书？"
                />
              </div>
            </div>
          </div>
        </div>

        <!-- 表单操作 -->
        <div class="form-actions">
          <button
            type="button"
            class="btn-reset"
            @click="resetForm"
            :disabled="submitting"
          >
            重置表单
          </button>
          <button
            type="submit"
            class="btn-submit"
            :disabled="submitting || uploading"
          >
            <span v-if="submitting" class="loading-spinner"></span>
            {{ submitting ? '上传中...' : '提交上传' }}
          </button>
        </div>
      </form>
    </div>

    <!-- 上传结果提示 -->
    <div v-if="uploadResult" class="result-modal" :class="uploadResult.type">
      <div class="result-content">
        <div class="result-icon">
          {{ uploadResult.type === 'success' ? '✅' : '❌' }}
        </div>
        <h3>{{ uploadResult.title }}</h3>
        <p>{{ uploadResult.message }}</p >
        <div class="result-actions">
          <button
            v-if="uploadResult.type === 'success'"
            class="btn-view"
            @click="viewUploadedBook"
          >
            查看图书
          </button>
          <button
            class="btn-close"
            @click="closeResultModal"
          >
            {{ uploadResult.type === 'success' ? '继续上传' : '重新上传' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
<script>
import { ref, reactive, computed, watch } from 'vue'
import { useRouter } from 'vue-router'

export default {
  name: 'UploadBookView',
  
  setup() {
    const router = useRouter()
    const fileInput = ref(null)
    
    // 表单数据
    const form = reactive({
      title: '',
      author: '',
      isbn: '',
      publisher: '',
      category: '',
      language: 'zh',
      pages: '',
      year: new Date().getFullYear(),
      description: '',
      borrowDays: '14',
      available: true,
      isHot: false,
      recommendReason: ''
    })
    
    // 错误信息
    const errors = reactive({
      title: '',
      author: '',
      category: '',
      description: ''
    })
    
    // 文件相关
    const selectedFile = ref(null)
    const previewUrl = ref('')
    const isDragging = ref(false)
    const uploading = ref(false)
    const uploadProgress = ref(0)
    
    // 表单状态
    const submitting = ref(false)
    const showAdvanced = ref(false)
    
    // 上传结果
    const uploadResult = ref(null)
    const uploadedBookId = ref(null)
    
    // 图书分类选项
    const categories = ref([
      { value: 'literature', label: '文学小说' },
      { value: 'technology', label: '科学技术' },
      { value: 'computer', label: '计算机' },
      { value: 'economics', label: '经济管理' },
      { value: 'history', label: '历史地理' },
      { value: 'philosophy', label: '哲学宗教' },
      { value: 'art', label: '艺术设计' },
      { value: 'education', label: '教育学习' },
      { value: 'life', label: '生活健康' },
      { value: 'other', label: '其他' }
    ])
    
    // 监视描述字数
    const descriptionLength = computed(() => form.description.length)
    
    watch(descriptionLength, (newVal) => {
      if (newVal > 500) {
        form.description = form.description.substring(0, 500)
      }
    })
    
    // 表单验证
    const validateForm = () => {
      let isValid = true
      
      // 清空之前的错误
      Object.keys(errors).forEach(key => errors[key] = '')
      
      // 验证标题
      if (!form.title.trim()) {
        errors.title = '图书名称不能为空'
        isValid = false
      } else if (form.title.length > 100) {
        errors.title = '图书名称不能超过100个字符'
        isValid = false
      }
      
      // 验证作者
      if (!form.author.trim()) {
        errors.author = '作者不能为空'
        isValid = false
      }
      
      // 验证分类
      if (!form.category) {
        errors.category = '请选择图书分类'
        isValid = false
      }
      
      // 验证描述
      if (!form.description.trim()) {
        errors.description = '图书描述不能为空'
        isValid = false
      } else if (form.description.length < 10) {
        errors.description = '描述至少10个字符'
        isValid = false
      }
      
      // 验证ISBN格式（可选）
      if (form.isbn && !/^[\d-]+$/.test(form.isbn)) {
        alert('ISBN格式不正确，只能包含数字和横线')
        isValid = false
      }
      
      return isValid
    }
    
    // 触发文件选择
    const triggerFileInput = () => {
      fileInput.value?.click()
    }
    
    // 处理文件选择
    const handleFileSelect = (event) => {
      const file = event.target.files[0]
      processFile(file)
    }
    
    // 处理拖拽
    const handleDragOver = (event) => {
      event.preventDefault()
      isDragging.value = true
    }
    
    const handleDragLeave = () => {
      isDragging.value = false
    }
    
    const handleDrop = (event) => {
      event.preventDefault()
      isDragging.value = false
      
      const files = event.dataTransfer.files
      if (files.length > 0) {
        processFile(files[0])
      }
    }
    
    // 处理文件
    const processFile = (file) => {
      if (!file) return
      
      // 检查文件类型
      if (!file.type.startsWith('image/')) {
        showError('请选择图片文件')
        return
      }
      
      // 检查文件大小（5MB）
      if (file.size > 5 * 1024 * 1024) {
        showError('图片大小不能超过5MB')
        return
      }
      
      selectedFile.value = file
      
      // 创建预览
      const reader = new FileReader()
      reader.onload = (e) => {
        previewUrl.value = e.target.result
      }
      reader.readAsDataURL(file)
    }
    
    // 移除图片
    const removeImage = () => {
      selectedFile.value = null
      previewUrl.value = ''
      if (fileInput.value) {
        fileInput.value.value = ''
      }
    }
    
    // 上传图片到服务器（模拟）
    const uploadImage = async () => {
      if (!selectedFile.value) return null
      
      uploading.value = true
      uploadProgress.value = 0
      
      // 模拟上传进度
      const interval = setInterval(() => {
        if (uploadProgress.value < 90) {
          uploadProgress.value += 10
        }
      }, 200)
      
      try {
        // 模拟API请求
        await new Promise(resolve => setTimeout(resolve, 2000))
        
        // 实际项目中应该上传到服务器
        // const formData = new FormData()
        // formData.append('image', selectedFile.value)
        // const response = await axios.post('/api/upload', formData, {
        //   onUploadProgress: (progressEvent) => {
        //     const percentCompleted = Math.round(
        //       (progressEvent.loaded * 100) / progressEvent.total
        //     )
        //     uploadProgress.value = percentCompleted
        //   }
        // })
        
        clearInterval(interval)
        uploadProgress.value = 100
        uploading.value = false
        
        // 模拟返回的图片URL
        return 'https://picsum.photos/seed/book' + Date.now() + '/400/600'
      } catch (error) {
        clearInterval(interval)
        uploading.value = false
        throw error
      }
    }
    
    // 提交表单
    const handleSubmit = async () => {
      // 验证表单
      if (!validateForm()) {
        showError('请检查表单填写是否正确')
        return
      }
      
      submitting.value = true
      
      try {
        // 上传图片
        let imageUrl = null
        if (selectedFile.value) {
          imageUrl = await uploadImage()
        }
        
        // 模拟API请求
        await new Promise(resolve => setTimeout(resolve, 1000))
        
        // 构建提交数据
        const bookData = {
          ...form,
          cover: imageUrl || '/default-book.jpg',
          uploadTime: new Date().toISOString(),
          uploader: localStorage.getItem('username') || '匿名用户',
          status: 'pending', // 审核状态
          views: 0,
          likes: 0
        }
        
        // 模拟返回的图书ID
        uploadedBookId.value = Date.now()
        
        // 显示成功结果
        showSuccess({
          title: '上传成功！',
          message: '您的图书已提交审核，管理员将在24小时内审核。'
        })
        
        // 重置表单
        resetForm()
        
      } catch (error) {
        showError({
          title: '上传失败',
          message: error.message || '网络错误，请稍后重试'
        })
      } finally {
        submitting.value = false
      }
    }
    
    // 重置表单
    const resetForm = () => {
      Object.keys(form).forEach(key => {
        if (key === 'language') form[key] = 'zh'
        else if (key === 'borrowDays') form[key] = '14'
        else if (key === 'available') form[key] = true
        else if (key === 'isHot') form[key] = false
        else if (key === 'year') form[key] = new Date().getFullYear()
        else form[key] = ''
      })
      
      Object.keys(errors).forEach(key => errors[key] = '')
      
      removeImage()
      uploadResult.value = null
    }
    
    // 切换高级选项
    const toggleAdvanced = () => {
      showAdvanced.value = !showAdvanced.value
    }
    
    // 显示成功提示
    const showSuccess = (result) => {
      uploadResult.value = {
        type: 'success',
        ...result
      }
    }
    
    // 显示错误提示
    const showError = (message) => {
      if (typeof message === 'string') {
        uploadResult.value = {
          type: 'error',
          title: '操作失败',
          message
        }
      } else {
        uploadResult.value = {
          type: 'error',
          ...message
        }
      }
    }
    
    // 关闭结果弹窗
    const closeResultModal = () => {
      uploadResult.value = null
    }
    
    // 查看已上传的图书
    const viewUploadedBook = () => {
      if (uploadedBookId.value) {
        router.push(`/books/${uploadedBookId.value}`)
      }
    }
    
    return {
      // refs
      fileInput,
      
      // 数据
      form,
      errors,
      categories,
      previewUrl,
      isDragging,
      uploading,
      uploadProgress,
      submitting,
      showAdvanced,
      uploadResult,
      
      // 方法
      handleSubmit,
      resetForm,
      triggerFileInput,
      handleFileSelect,
      handleDragOver,
      handleDragLeave,
      handleDrop,
      removeImage,
      toggleAdvanced,
      closeResultModal,
      viewUploadedBook
    }
  }
}
</script>
<style scoped>
.upload-page {
  max-width: 1000px;
  margin: 0 auto;
  padding: 20px;
  min-height: calc(100vh - 100px);
}

/* 页面标题 */
.page-header {
  text-align: center;
  margin-bottom: 40px;
  padding: 30px 20px;
  background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%);
  border-radius: 16px;
  color: white;
  box-shadow: 0 8px 20px rgba(79, 70, 229, 0.2);
}

.page-header h1 {
  font-size: 2.5rem;
  margin-bottom: 12px;
  font-weight: bold;
}

.subtitle {
  font-size: 1.1rem;
  opacity: 0.9;
  margin: 0;
  font-weight: 300;
}

/* 上传容器 */
.upload-container {
  background: white;
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  overflow: hidden;
  margin-bottom: 40px;
}

.upload-form {
  padding: 30px;
}

/* 表单分区 */
.form-section {
  margin-bottom: 35px;
  padding-bottom: 30px;
  border-bottom: 1px solid #e5e7eb;
}

.form-section:last-child {
  border-bottom: none;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 25px;
  color: #1f2937;
  font-size: 1.2rem;
  font-weight: 600;
}

.step-number {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  background: linear-gradient(135deg, #4f46e5, #7c3aed);
  color: white;
  border-radius: 50%;
  font-size: 0.9rem;
  font-weight: bold;
}

/* 表单网格 */
.form-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 24px;
  margin-bottom: 24px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-group.full-width {
  grid-column: 1 / -1;
}

/* 标签样式 */
label {
  font-weight: 500;
  color: #374151;
  font-size: 0.95rem;
  display: flex;
  align-items: center;
  gap: 8px;
}

label.required::after {
  content: '*';
  color: #ef4444;
  margin-left: 4px;
}

.icon {
  font-size: 1.1rem;
}

/* 输入框样式 */
input, select, textarea {
  padding: 12px 16px;
  border: 2px solid #e5e7eb;
  border-radius: 10px;
  font-size: 1rem;
  color: #1f2937;
  background: white;
  transition: all 0.2s;
}

input:focus, select:focus, textarea:focus {
  outline: none;
  border-color: #4f46e5;
  box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.1);
}

input.error, select.error, textarea.error {
  border-color: #ef4444;
}

input::placeholder, textarea::placeholder {
  color: #9ca3af;
}

textarea {
  resize: vertical;
  min-height: 100px;
  font-family: inherit;
  line-height: 1.5;
}

/* 字符计数 */
.char-count {
  text-align: right;
  font-size: 0.85rem;
  color: #6b7280;
  margin-top: 4px;
}

/* 错误消息 */
.error-message {
  color: #ef4444;
  font-size: 0.85rem;
  margin-top: 4px;
}

/* 复选框样式 */
.checkbox-label {
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  padding: 8px 0;
}

.checkbox-label input[type="checkbox"] {
  width: 18px;
  height: 18px;
  cursor: pointer;
}

.checkbox-text {
  color: #374151;
  font-size: 0.95rem;
}

/* 上传区域 */
.upload-area {
  position: relative;
}

.upload-dropzone {
  border: 3px dashed #d1d5db;
  border-radius: 12px;
  padding: 50px 20px;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s;
  background: #f9fafb;
}

.upload-dropzone:hover {
  border-color: #4f46e5;
  background: #f3f4f6;
}

.upload-dropzone.dragover {
  border-color: #4f46e5;
  background: rgba(79, 70, 229, 0.05);
}

.upload-icon {
  font-size: 3rem;
  margin-bottom: 15px;
  opacity: 0.7;
}

.upload-text {
  font-size: 1.1rem;
  color: #1f2937;
  margin-bottom: 8px;
  font-weight: 500;
}

.upload-hint {
  font-size: 0.9rem;
  color: #6b7280;
  margin: 0;
}

/* 图片预览 */
.preview-container {
  position: relative;
  width: 200px;
  height: 250px;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.preview-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.remove-btn {
  position: absolute;
  top: 10px;
  right: 10px;
  width: 30px;
  height: 30px;
  background: rgba(239, 68, 68, 0.9);
  color: white;
  border: none;
  border-radius: 50%;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.remove-btn:hover {
  background: #dc2626;
  transform: scale(1.1);
}

.remove-icon {
  font-size: 1.2rem;
  font-weight: bold;
}

/* 上传进度 */
.upload-progress {
  margin-top: 20px;
  width: 100%;
}

.progress-bar {
  height: 8px;
  background: #e5e7eb;
  border-radius: 4px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #10b981, #34d399);
  transition: width 0.3s ease;
}

.progress-text {
  margin-top: 8px;
  text-align: center;
  color: #6b7280;
  font-size: 0.9rem;
}

/* 高级选项 */
.advanced-header {
  cursor: pointer;
  user-select: none;
}

.toggle-icon {
  margin-left: auto;
  color: #6b7280;
  transition: transform 0.3s;
}

.advanced-content {
  animation: slideDown 0.3s ease;
}

@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 表单操作按钮 */
.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 20px;
  margin-top: 40px;
  padding-top: 30px;
  border-top: 1px solid #e5e7eb;
}

.btn-reset {
  padding: 12px 28px;
  background: #f3f4f6;
  color: #374151;
  border: 2px solid #d1d5db;
  border-radius: 10px;
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-reset:hover:not(:disabled) {
  background: #e5e7eb;
  border-color: #9ca3af;
}

.btn-reset:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-submit {
  padding: 12px 36px;
  background: linear-gradient(135deg, #4f46e5, #7c3aed);
  color: white;
  border: none;
  border-radius: 10px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  min-width: 140px;
}

.btn-submit:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(79, 70, 229, 0.3);
}

.btn-submit:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

/* 加载动画 */
.loading-spinner {
  width: 18px;
  height: 18px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top-color: white;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

/* 结果弹窗 */
.result-modal {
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

.result-modal.success {
  animation: fadeIn 0.3s ease;
}

.result-modal.error {
  animation: fadeIn 0.3s ease;
}

.result-content {
  background: white;
  border-radius: 20px;
  padding: 40px;
  max-width: 450px;
  width: 90%;
  text-align: center;
  animation: slideUp 0.4s ease;
}

.result-icon {
  font-size: 4rem;
  margin-bottom: 20px;
}

.result-content h3 {
  font-size: 1.5rem;
  color: #1f2937;
  margin-bottom: 15px;
}

.result-content p {
  color: #6b7280;
  margin-bottom: 25px;
  line-height: 1.6;
}

.result-actions {
  display: flex;
  gap: 15px;
  justify-content: center;
}

.btn-view {
  padding: 10px 24px;
  background: #4f46e5;
  color: white;
  border: none;
  border-radius: 8px;
  font-weight: 500;
  cursor: pointer;
  transition: background 0.2s;
}

.btn-view:hover {
  background: #4338ca;
}

.btn-close {
  padding: 10px 24px;
  background: #f3f4f6;
  color: #374151;
  border: 2px solid #d1d5db;
  border-radius: 8px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-close:hover {
  background: #e5e7eb;
}

/* 动画 */
@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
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

/* 响应式设计 */
@media (max-width: 768px) {
  .upload-page {
    padding: 15px;
  }
  
  .page-header {
    padding: 20px 15px;
    margin-bottom: 30px;
  }
  
  .page-header h1 {
    font-size: 2rem;
  }
  
  .upload-form {
    padding: 20px;
  }
  
  .form-grid {
    grid-template-columns: 1fr;
    gap: 20px;
  }
  
  .form-actions {
    flex-direction: column;
    gap: 15px;
  }
  
  .btn-reset, .btn-submit {
    width: 100%;
  }
  
  .preview-container {
    width: 150px;
    height: 200px;
  }
}

@media (max-width: 480px) {
  .result-content {
    padding: 30px 20px;
  }
  
  .result-actions {
    flex-direction: column;
  }
  
  .btn-view, .btn-close {
    width: 100%;
  }
  
  .upload-dropzone {
    padding: 30px 15px;
  }
}
</style>