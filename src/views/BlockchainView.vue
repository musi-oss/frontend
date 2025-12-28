
<template>
  <div class="blockchain-page">
    <!-- 页面标题 -->
    <div class="page-header">
      <h1>🔗 区块链系统</h1>
      <p class="subtitle">基于区块链技术的图书数字资产管理系统</p >
      <div class="network-status">
        <span class="status-dot" :class="networkStatus"></span>
        {{ networkText }}
      </div>
    </div>

    <!-- 区块链概览 -->
    <div class="blockchain-overview">
      <div class="overview-card">
        <div class="overview-icon">📚</div>
        <div class="overview-content">
          <div class="overview-value">{{ blockchainStats.books }}</div>
          <div class="overview-label">上链图书</div>
        </div>
      </div>
      <div class="overview-card">
        <div class="overview-icon">⛓️</div>
        <div class="overview-content">
          <div class="overview-value">{{ blockchainStats.blocks }}</div>
          <div class="overview-label">区块数量</div>
        </div>
      </div>
      <div class="overview-card">
        <div class="overview-icon">💰</div>
        <div class="overview-content">
          <div class="overview-value">{{ blockchainStats.transactions }}</div>
          <div class="overview-label">交易记录</div>
        </div>
      </div>
      <div class="overview-card">
        <div class="overview-icon">👥</div>
        <div class="overview-content">
          <div class="overview-value">{{ blockchainStats.users }}</div>
          <div class="overview-label">链上用户</div>
        </div>
      </div>
    </div>

    <!-- 主要功能区 -->
    <div class="main-features">
      <!-- 左侧：图书上链 -->
      <div class="feature-section">
        <div class="section-header">
          <h2>
            <i class="section-icon">🔄</i>
            图书信息上链
          </h2>
          <p class="section-desc">将图书元数据永久记录在区块链上，确保信息不可篡改</p >
        </div>

        <div class="feature-content">
          <!-- 上链表单 -->
          <div class="onchain-form">
            <div class="form-group">
              <label class="form-label">
                <i class="label-icon">📖</i>
                选择图书
              </label>
              <select v-model="selectedBook" class="book-select">
                <option value="" disabled>请选择要上链的图书</option>
                <option v-for="book in availableBooks" :key="book.id" :value="book.id">
                  {{ book.title }} - {{ book.author }}
                </option>
              </select>
            </div>

            <div class="form-group">
              <label class="form-label">
                <i class="label-icon">🏷️</i>
                上链类型
              </label>
              <div class="type-options">
                <div 
                  v-for="type in onchainTypes" 
                  :key="type.value"
                  class="type-option"
                  :class="{ 'active': selectedType === type.value }"
                  @click="selectedType = type.value"
                >
                  <div class="type-icon">{{ type.icon }}</div>
                  <div class="type-info">
                    <div class="type-name">{{ type.name }}</div>
                    <div class="type-desc">{{ type.desc }}</div>
                  </div>
                </div>
              </div>
            </div>

            <div class="form-group">
              <label class="form-label">
                <i class="label-icon">💎</i>
                选择链
              </label>
              <div class="chain-selector">
                <div 
                  v-for="chain in chains" 
                  :key="chain.id"
                  class="chain-option"
                  :class="{ 'active': selectedChain === chain.id }"
                  @click="selectedChain = chain.id"
                >
                  <div class="chain-logo">
                    < img :src="chain.logo" :alt="chain.name">
                  </div>
                  <div class="chain-info">
                    <div class="chain-name">{{ chain.name }}</div>
                    <div class="chain-fee">
                      费用: {{ chain.fee }} ETH
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- 上链预览 -->
            <div class="onchain-preview" v-if="selectedBookData">
              <h4>上链预览</h4>
              <div class="preview-content">
                <div class="preview-item">
                  <span class="preview-label">图书哈希：</span>
                  <span class="preview-value hash-value">{{ generateBookHash(selectedBookData) }}</span>
                  <button class="copy-btn" @click="copyHash(generateBookHash(selectedBookData))">
                    复制
                  </button>
                </div>
                <div class="preview-item">
                  <span class="preview-label">上链费用：</span>
                  <span class="preview-value">{{ calculateFee() }} ETH</span>
                </div>
                <div class="preview-item">
                  <span class="preview-label">预计时间：</span>
                  <span class="preview-value">~15秒</span>
                </div>
              </div>
            </div>

            <button 
              class="onchain-btn"
              :disabled="!selectedBook || onchaining"
              @click="startOnchain"
            >
              <span v-if="onchaining" class="loading-spinner"></span>
              {{ onchaining ? '正在上链...' : '开始上链' }}
            </button>
          </div>
        </div>
      </div>

      <!-- 右侧：区块链浏览器 -->
      <div class="feature-section">
        <div class="section-header">
          <h2>
            <i class="section-icon">🔍</i>
            区块链浏览器
          </h2>
          <p class="section-desc">实时查看区块信息和交易记录</p >
        </div>

        <div class="feature-content">
          <!-- 区块列表 -->
          <div class="block-list">
            <div class="list-header">
              <h3>最新区块</h3>
              <button class="refresh-btn" @click="refreshBlocks">
                <i class="refresh-icon">🔄</i>
              </button>
            </div>

            <div class="blocks-container">
              <div 
                v-for="block in blocks" 
                :key="block.hash"
                class="block-card"
                @click="viewBlockDetail(block.hash)"
              >
                <div class="block-header">
                  <div class="block-number">
                    #{{ block.number }}
                  </div>
                  <div class="block-time">
                    {{ formatTime(block.timestamp) }}
                  </div>
                </div>
                <div class="block-hash">
                  {{ truncateHash(block.hash) }}
                </div>
                <div class="block-stats">
                  <div class="stat">
                    <span class="stat-label">交易数：</span>
                    <span class="stat-value">{{ block.transactions }}</span>
                  </div>
                  <div class="stat">
                    <span class="stat-label">矿工：</span>
                    <span class="stat-value miner-address">
                      {{ truncateHash(block.miner) }}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- 交易历史 -->
          <div class="transaction-history">
            <h3>最新交易</h3>
            <div class="transactions-table">
              <div class="table-header">
                <div class="header-cell">哈希</div>
                <div class="header-cell">类型</div>
                <div class="header-cell">金额</div>
                <div class="header-cell">状态</div>
              </div>
              <div 
                v-for="tx in transactions" 
                :key="tx.hash"
                class="table-row"
                @click="viewTransactionDetail(tx.hash)"
              >
                <div class="table-cell hash-cell">
                  {{ truncateHash(tx.hash) }}
                </div>
                <div class="table-cell">
                  <span class="tx-type" :class="tx.type">
                    {{ tx.type === 'mint' ? '铸造' : tx.type === 'transfer' ? '转移' : '其他' }}
                  </span>
                </div>
                <div class="table-cell">
                  {{ tx.amount }} ETH
                </div>
                <div class="table-cell">
                  <span class="status-badge" :class="tx.status">
                    {{ tx.status === 'confirmed' ? '已确认' : '待确认' }}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 数字证书区域 -->
    <div class="certificate-section">
      <div class="section-header">
        <h2>
          <i class="section-icon">🏆</i>
          数字证书
        </h2>
        <p class="section-desc">为图书阅读和贡献颁发可验证的数字证书</p >
      </div>

      <div class="certificates-container">
        <div class="certificate-card" v-for="cert in certificates" :key="cert.id">
          <div class="certificate-header">
            <div class="certificate-badge">
              <i class="badge-icon">{{ cert.icon }}</i>
            </div>
            <div class="certificate-info">
              <h3 class="certificate-title">{{ cert.title }}</h3>
              <p class="certificate-desc">{{ cert.description }}</p >
            </div>
          </div>
          <div class="certificate-body">
            <div class="certificate-details">
              <div class="detail-item">
                <span class="detail-label">颁发时间：</span>
                <span class="detail-value">{{ formatTime(cert.issuedAt) }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">证书ID：</span>
                <span class="detail-value hash-value">{{ truncateHash(cert.id) }}</span>
              </div>
              <div class="detail-item">
                <span class="detail-label">状态：</span>
                <span class="detail-value verified" v-if="cert.verified">
                  <i class="verify-icon">✅</i> 已验证
                </span>
                <span class="detail-value pending" v-else>
                  <i class="verify-icon">⏳</i> 验证中
                </span>
              </div>
            </div>
            <div class="certificate-actions">
              <button class="view-btn" @click="viewCertificate(cert.id)">
                查看证书
              </button>
              <button class="share-btn" @click="shareCertificate(cert.id)">
                分享
              </button>
              <button class="verify-btn" @click="verifyCertificate(cert.id)">
                验证
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 智能合约交互 -->
    <div class="smart-contract-section">
      <div class="section-header">
        <h2>
          <i class="section-icon">🤖</i>
          智能合约
        </h2>
        <p class="section-desc">与图书管理智能合约进行交互</p >
      </div>

      <div class="contract-container">
        <div class="contract-info">
          <div class="contract-address">
            <span class="address-label">合约地址：</span>
            <span class="address-value">{{ contractAddress }}</span>
            <button class="copy-btn" @click="copyAddress(contractAddress)">
              复制
            </button>
          </div>
          <div class="contract-stats">
            <div class="stat-item">
              <div class="stat-value">{{ contractStats.totalBooks }}</div>
              <div class="stat-label">总图书数</div>
            </div>
            <div class="stat-item">
              <div class="stat-value">{{ contractStats.activeUsers }}</div>
              <div class="stat-label">活跃用户</div>
            </div>
            <div class="stat-item">
              <div class="stat-value">{{ contractStats.totalTransactions }}</div>
              <div class="stat-label">总交易</div>
            </div>
          </div>
        </div>

        <div class="contract-actions">
          <div class="action-card">
            <div class="action-icon">📝</div>
            <h3>注册图书</h3>
            <p>将新图书注册到区块链</p >
            <button class="action-btn" @click="showRegisterModal = true">
              开始注册
            </button>
          </div>
          <div class="action-card">
            <div class="action-icon">🔄</div>
            <h3>转移所有权</h3>
            <p>将图书所有权转移给其他用户</p >
            <button class="action-btn" @click="showTransferModal = true">
              转移
            </button>
          </div>
          <div class="action-card">
            <div class="action-icon">📊</div>
            <h3>查询状态</h3>
            <p>查询图书在区块链上的状态</p >
            <button class="action-btn" @click="showQueryModal = true">
              查询
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- 上链结果弹窗 -->
    <div v-if="showResultModal" class="result-modal">
      <div class="modal-content">
        <div class="modal-icon success">
          ✅
        </div>
        <h3>上链成功！</h3>
        <p class="result-message">{{ resultMessage }}</p >
        <div class="result-details">
          <div class="detail">
            <span class="label">交易哈希：</span>
            <span class="value">{{ transactionHash }}</span>
          </div>
          <div class="detail">
            <span class="label">区块高度：</span>
            <span class="value">{{ blockNumber }}</span>
          </div>
          <div class="detail">
            <span class="label">Gas消耗：</span>
            <span class="value">{{ gasUsed }} Gwei</span>
          </div>
        </div>
        <div class="modal-actions">
          <button class="btn-view" @click="viewOnchainTransaction">
            查看交易
          </button>
          <button class="btn-close" @click="closeResultModal">
            完成
          </button>
        </div>
      </div>
    </div>

    <!-- 网络状态指示器 -->
    <div class="network-indicator" :class="networkStatus">
      <div class="indicator-dot"></div>
      <span class="indicator-text">{{ networkText }}</span>
    </div>
  </div>
</template>
<script>
import { ref, reactive, computed, onMounted } from 'vue'

export default {
  name: 'BlockchainView',
  
  setup() {
    // 网络状态
    const networkStatus = ref('connected')
    const networkText = computed(() => {
      switch (networkStatus.value) {
        case 'connected': return '已连接到区块链网络'
        case 'connecting': return '正在连接...'
        case 'disconnected': return '网络断开'
        default: return '未知状态'
      }
    })
    
    // 区块链统计
    const blockchainStats = reactive({
      books: 1248,
      blocks: 8902,
      transactions: 23456,
      users: 567
    })
    
    // 可上链图书列表
    const availableBooks = ref([
      { id: 1, title: 'Vue.js设计与实现', author: '霍春阳', isbn: '978-7-121-12345-6' },
      { id: 2, title: 'JavaScript高级程序设计', author: '尼古拉斯·泽卡斯', isbn: '978-7-115-12345-7' },
      { id: 3, title: '算法导论', author: '托马斯·科尔曼', isbn: '978-7-111-12345-8' },
      { id: 4, title: '深入浅出Node.js', author: '朴灵', isbn: '978-7-121-12345-9' },
      { id: 5, title: 'Python编程从入门到实践', author: 'Eric Matthes', isbn: '978-7-115-12345-0' }
    ])
    
    // 上链类型
    const onchainTypes = ref([
      { value: 'metadata', name: '元数据上链', desc: '仅上链图书基本信息', icon: '📋' },
      { value: 'full', name: '完整上链', desc: '上链图书完整信息', icon: '📚' },
      { value: 'certificate', name: '证书上链', desc: '生成数字证书', icon: '🏆' }
    ])
    
    // 支持的区块链
    const chains = ref([
      { id: 'ethereum', name: 'Ethereum', fee: 0.001, logo: 'https://cryptologos.cc/logos/ethereum-eth-logo.png' },
      { id: 'polygon', name: 'Polygon', fee: 0.0001, logo: 'https://cryptologos.cc/logos/polygon-matic-logo.png' },
      { id: 'bsc', name: 'Binance Smart Chain', fee: 0.0005, logo: 'https://cryptologos.cc/logos/binance-coin-bnb-logo.png' },
      { id: 'arbitrum', name: 'Arbitrum', fee: 0.0002, logo: 'https://cryptologos.cc/logos/arbitrum-arb-logo.png' }
    ])
    
    // 选中的值
    const selectedBook = ref('')
    const selectedType = ref('metadata')
    const selectedChain = ref('polygon')
    const onchaining = ref(false)
    
    // 选中的图书数据
    const selectedBookData = computed(() => {
      return availableBooks.value.find(book => book.id === selectedBook.value)
    })
    
    // 区块数据
    const blocks = ref([
      { 
        hash: '0x4a3b2c1d0e9f8a7b6c5d4e3f2a1b0c9d8e7f6a5b4c3d2e1f0a9b8c7d6e5f4a3b2c1',
        number: 8902,
        timestamp: new Date(Date.now() - 120000).toISOString(),
        transactions: 15,
        miner: '0x7a6b5c4d3e2f1a0b9c8d7e6f5a4b3c2d1e0f9a8b'
      },
      { 
        hash: '0x5b4c3d2e1f0a9b8c7d6e5f4a3b2c1d0e9f8a7b6c5d4e3f2a1b0c9d8e7f6a5b4c3',
        number: 8901,
        timestamp: new Date(Date.now() - 240000).toISOString(),
        transactions: 8,
        miner: '0x8b7c6d5e4f3a2b1c0d9e8f7a6b5c4d3e2f1a0b9c'
      },
      { 
        hash: '0x6c5d4e3f2a1b0c9d8e7f6a5b4c3d2e1f0a9b8c7d6e5f4a3b2c1d0e9f8a7b6c5d4',
        number: 8900,
        timestamp: new Date(Date.now() - 360000).toISOString(),
        transactions: 12,
        miner: '0x9c8d7e6f5a4b3c2d1e0f9a8b7c6d5e4f3a2b1c0d'
      },
      { 
        hash: '0x7d6e5f4a3b2c1d0e9f8a7b6c5d4e3f2a1b0c9d8e7f6a5b4c3d2e1f0a9b8c7d6e5',
        number: 8899,
        timestamp: new Date(Date.now() - 480000).toISOString(),
        transactions: 6,
        miner: '0x0d9e8f7a6b5c4d3e2f1a0b9c8d7e6f5a4b3c2d1e'
      }
    ])
    
    // 交易数据
    const transactions = ref([
      { 
        hash: '0x3f2a1b0c9d8e7f6a5b4c3d2e1f0a9b8c7d6e5f4a3b2c1d0e9f8a7b6c5d4e3f2a1',
        type: 'mint',
        amount: 0,
        status: 'confirmed',
        timestamp: new Date(Date.now() - 60000).toISOString()
      },
      { 
        hash: '0x2e1f0a9b8c7d6e5f4a3b2c1d0e9f8a7b6c5d4e3f2a1b0c9d8e7f6a5b4c3d2e1f0',
        type: 'transfer',
        amount: 0.001,
        status: 'confirmed',
        timestamp: new Date(Date.now() - 180000).toISOString()
      },
      { 
        hash: '0x1f0a9b8c7d6e5f4a3b2c1d0e9f8a7b6c5d4e3f2a1b0c9d8e7f6a5b4c3d2e1f0a9',
        type: 'mint',
        amount: 0,
        status: 'pending',
        timestamp: new Date(Date.now() - 300000).toISOString()
      },
      { 
        hash: '0x0a9b8c7d6e5f4a3b2c1d0e9f8a7b6c5d4e3f2a1b0c9d8e7f6a5b4c3d2e1f0a9b',
        type: 'transfer',
        amount: 0.0005,
        status: 'confirmed',
        timestamp: new Date(Date.now() - 420000).toISOString()
      }
    ])
    
    // 数字证书
    const certificates = ref([
      {
        id: '0x8c7d6e5f4a3b2c1d0e9f8a7b6c5d4e3f2a1b0c9d8e7f6a5b4c3d2e1f0a9b8c7d6',
        title: '图书贡献者证书',
        description: '为社区贡献5本以上图书',
        icon: '🌟',
        issuedAt: new Date(Date.now() - 86400000).toISOString(),
        verified: true
      },
      {
        id: '0x9d8e7f6a5b4c3d2e1f0a9b8c7d6e5f4a3b2c1d0e9f8a7b6c5d4e3f2a1b0c9d8e7',
        title: '阅读达人证书',
        description: '连续30天坚持阅读',
        icon: '📖',
        issuedAt: new Date(Date.now() - 172800000).toISOString(),
        verified: true
      },
      {
        id: '0xae9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0',
        title: '技术分享证书',
        description: '在社区发表10篇以上技术文章',
        icon: '💻',
        issuedAt: new Date(Date.now() - 259200000).toISOString(),
        verified: false
      }
    ])
    
    // 智能合约信息
    const contractAddress = '0x742d35Cc6634C0532925a3b844Bc9e63F53a5C2d'
    const contractStats = reactive({
      totalBooks: 1248,
      activeUsers: 567,
      totalTransactions: 23456
    })
    
    // 弹窗状态
    const showResultModal = ref(false)
    const showRegisterModal = ref(false)
    const showTransferModal = ref(false)
    const showQueryModal = ref(false)
    
    // 上链结果
    const resultMessage = ref('')
    const transactionHash = ref('')
    const blockNumber = ref(0)
    const gasUsed = ref(0)
    
    // 方法：生成图书哈希
    const generateBookHash = (book) => {
      if (!book) return ''
      const data = `${book.title}|${book.author}|${book.isbn}|${Date.now()}`
      // 模拟哈希生成
      return '0x' + Array.from(data)
        .map(char => char.charCodeAt(0).toString(16))
        .join('')
        .substring(0, 64)
    }
    
    // 方法：计算费用
    const calculateFee = () => {
      const chain = chains.value.find(c => c.id === selectedChain.value)
      const typeMultiplier = {
        metadata: 1,
        full: 1.5,
        certificate: 2
      }
      return (chain?.fee || 0.001) * typeMultiplier[selectedType.value]
    }
    
    // 方法：复制哈希
    const copyHash = (hash) => {
      navigator.clipboard.writeText(hash)
      showToast('哈希已复制到剪贴板')
    }
    
    // 方法：复制地址
    const copyAddress = (address) => {
      navigator.clipboard.writeText(address)
      showToast('地址已复制到剪贴板')
    }
    
    // 方法：格式化时间
    const formatTime = (timeString) => {
      const time = new Date(timeString)
      const now = new Date()
      const diff = now - time
      
      if (diff < 60000) return '刚刚'
      if (diff < 3600000) return Math.floor(diff / 60000) + '分钟前'
      if (diff < 86400000) return Math.floor(diff / 3600000) + '小时前'
      if (diff < 604800000) return Math.floor(diff / 86400000) + '天前'
      
      return time.toLocaleDateString('zh-CN')
    }
    
    // 方法：截断哈希
    const truncateHash = (hash) => {
      if (!hash) return ''
      return hash.substring(0, 8) + '...' + hash.substring(hash.length - 6)
    }
    
    // 方法：刷新区块
    const refreshBlocks = () => {
      showToast('正在更新区块数据...')
      // 模拟更新
      blockchainStats.blocks++
      blocks.value.unshift({
        hash: '0x' + Math.random().toString(16).substring(2, 66),
        number: blockchainStats.blocks,
        timestamp: new Date().toISOString(),
        transactions: Math.floor(Math.random() * 10) + 1,
        miner: '0x' + Math.random().toString(16).substring(2, 42)
      })
    }
    
    // 方法：查看区块详情
    const viewBlockDetail = (hash) => {
      showToast(`查看区块 ${truncateHash(hash)} 详情...`)
    }
    
    // 方法：查看交易详情
    const viewTransactionDetail = (hash) => {
      showToast(`查看交易 ${truncateHash(hash)} 详情...`)
    }
    // 方法：开始上链
    const startOnchain = async () => {
      if (!selectedBook.value) {
        showToast('请选择要上链的图书')
        return
      }
      
      onchaining.value = true
      networkStatus.value = 'connecting'
      
      try {
        // 模拟上链过程
        await new Promise(resolve => setTimeout(resolve, 2000))
        
        // 生成交易信息
        transactionHash.value = '0x' + Math.random().toString(16).substring(2, 66)
        blockNumber.value = blockchainStats.blocks + 1
        gasUsed.value = Math.floor(Math.random() * 50000) + 30000
        
        // 更新统计
        blockchainStats.books++
        blockchainStats.blocks++
        blockchainStats.transactions++
        
        // 生成结果消息
        resultMessage.value = `《${selectedBookData.value.title}》已成功上链到${selectedChain.value.toUpperCase()}网络`
        
        // 显示结果弹窗
        showResultModal.value = true
        
        // 添加到交易记录
        transactions.value.unshift({
          hash: transactionHash.value,
          type: selectedType.value === 'certificate' ? 'mint' : 'mint',
          amount: 0,
          status: 'confirmed',
          timestamp: new Date().toISOString()
        })
        
        // 添加到区块记录
        blocks.value.unshift({
          hash: '0x' + Math.random().toString(16).substring(2, 66),
          number: blockNumber.value,
          timestamp: new Date().toISOString(),
          transactions: 1,
          miner: '0x' + Math.random().toString(16).substring(2, 42)
        })
        
        // 重置选择
        selectedBook.value = ''
        selectedType.value = 'metadata'
        
        showToast('上链成功！')
        
      } catch (error) {
        showToast('上链失败，请重试')
      } finally {
        onchaining.value = false
        networkStatus.value = 'connected'
      }
    }
    
    // 方法：查看数字证书
    const viewCertificate = (certId) => {
      const cert = certificates.value.find(c => c.id === certId)
      if (cert) {
        showToast(`查看证书：${cert.title}`)
      }
    }
    
    // 方法：分享证书
    const shareCertificate = (certId) => {
      const cert = certificates.value.find(c => c.id === certId)
      if (cert) {
        if (navigator.share) {
          navigator.share({
            title: cert.title,
            text: `我获得了${cert.title}: ${cert.description}`,
            url: window.location.origin + '/certificate/' + certId
          })
        } else {
          navigator.clipboard.writeText(window.location.origin + '/certificate/' + certId)
          showToast('证书链接已复制到剪贴板')
        }
      }
    }
    
    // 方法：验证证书
    const verifyCertificate = async (certId) => {
      const cert = certificates.value.find(c => c.id === certId)
      if (!cert) return
      
      showToast('正在验证证书...')
      
      // 模拟验证过程
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      cert.verified = true
      showToast('证书验证成功！')
    }
    
    // 方法：查看上链交易
    const viewOnchainTransaction = () => {
      showToast(`查看交易：${truncateHash(transactionHash.value)}`)
      // 在实际应用中，这里会跳转到区块链浏览器
      window.open(`https://polygonscan.com/tx/${transactionHash.value}`, '_blank')
    }
    
    // 方法：关闭结果弹窗
    const closeResultModal = () => {
      showResultModal.value = false
    }
    
    // 方法：显示提示
    const showToast = (message) => {
      const toast = document.createElement('div')
      toast.className = 'toast-message'
      toast.textContent = message
      toast.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #6366f1;
        color: white;
        padding: 12px 24px;
        border-radius: 8px;
        z-index: 1000;
        animation: slideIn 0.3s ease;
      `
      
      document.body.appendChild(toast)
      
      setTimeout(() => {
        toast.style.animation = 'slideOut 0.3s ease'
        setTimeout(() => {
          document.body.removeChild(toast)
        }, 300)
      }, 3000)
    }
    
    // 组件挂载时
    onMounted(() => {
      // 模拟网络连接检查
      setTimeout(() => {
        networkStatus.value = 'connected'
      }, 1000)
    })
    
    return {
      // 数据
      networkStatus,
      networkText,
      blockchainStats,
      availableBooks,
      onchainTypes,
      chains,
      selectedBook,
      selectedType,
      selectedChain,
      onchaining,
      selectedBookData,
      blocks,
      transactions,
      certificates,
      contractAddress,
      contractStats,
      showResultModal,
      resultMessage,
      transactionHash,
      blockNumber,
      gasUsed,
      
      // 方法
      generateBookHash,
      calculateFee,
      copyHash,
      copyAddress,
      formatTime,
      truncateHash,
      refreshBlocks,
      viewBlockDetail,
      viewTransactionDetail,
      startOnchain,
      viewCertificate,
      shareCertificate,
      verifyCertificate,
      viewOnchainTransaction,
      closeResultModal
    }
  }
}
</script>
<style scoped>
.blockchain-page {
  max-width: 1400px;
  margin: 0 auto;
  padding: 20px;
  min-height: calc(100vh - 100px);
}

/* 页面标题 */
.page-header {
  text-align: center;
  margin-bottom: 40px;
  padding: 40px 20px;
  background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
  border-radius: 20px;
  color: white;
  box-shadow: 0 12px 30px rgba(15, 23, 42, 0.3);
  position: relative;
  overflow: hidden;
}

.page-header::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 100"><path fill="rgba(99,102,241,0.1)" d="M0,50 Q250,0 500,50 T1000,50 V100 H0 Z"/></svg>');
  background-size: cover;
}

.page-header h1 {
  font-size: 3rem;
  margin-bottom: 15px;
  font-weight: bold;
  position: relative;
  text-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
}

.subtitle {
  font-size: 1.2rem;
  opacity: 0.9;
  margin: 0 0 20px 0;
  font-weight: 300;
  position: relative;
}

/* 网络状态 */
.network-status {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 10px 20px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 50px;
  backdrop-filter: blur(10px);
  position: relative;
}

.status-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: #ef4444;
  animation: pulse 2s infinite;
}

.status-dot.connected {
  background: #10b981;
  animation: pulse 2s infinite;
}

.status-dot.connecting {
  background: #f59e0b;
  animation: pulse 1s infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

/* 区块链概览 */
.blockchain-overview {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin-bottom: 40px;
}

.overview-card {
  background: white;
  border-radius: 16px;
  padding: 25px;
  display: flex;
  align-items: center;
  gap: 20px;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.08);
  transition: all 0.3s ease;
  border: 1px solid #e5e7eb;
}

.overview-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.12);
  border-color: #cbd5e0;
}

.overview-icon {
  font-size: 3rem;
  opacity: 0.8;
}

.overview-content {
  flex: 1;
}

.overview-value {
  font-size: 2.5rem;
  font-weight: bold;
  color: #0f172a;
  margin-bottom: 5px;
}

.overview-label {
  color: #64748b;
  font-size: 0.95rem;
  font-weight: 500;
}

/* 主要功能区 */
.main-features {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 30px;
  margin-bottom: 40px;
}

@media (max-width: 1024px) {
  .main-features {
    grid-template-columns: 1fr;
  }
}

/* 功能区通用样式 */
.feature-section {
  background: white;
  border-radius: 20px;
  overflow: hidden;
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
}

.section-header {
  padding: 25px 30px;
  background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
  border-bottom: 1px solid #e2e8f0;
}

.section-header h2 {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 0 0 10px 0;
  color: #0f172a;
  font-size: 1.5rem;
  font-weight: 600;
}

.section-icon {
  font-size: 1.5rem;
}

.section-desc {
  color: #64748b;
  margin: 0;
  font-size: 0.95rem;
}

.feature-content {
  padding: 30px;
}

/* 图书上链表单 */
.onchain-form {
  display: flex;
  flex-direction: column;
  gap: 25px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.form-label {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 500;
  color: #374151;
  font-size: 1rem;
}

.label-icon {
  font-size: 1.2rem;
}

/* 图书选择 */
.book-select {
  padding: 12px 16px;
  border: 2px solid #e5e7eb;
  border-radius: 12px;
  font-size: 1rem;
  color: #1f2937;
  background: white;
  cursor: pointer;
  transition: all 0.2s;
}

.book-select:focus {
  outline: none;
  border-color: #6366f1;
  box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.1);
}

/* 上链类型选项 */
.type-options {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 15px;
}

.type-option {
  border: 2px solid #e5e7eb;
  border-radius: 12px;
  padding: 20px;
  cursor: pointer;
  transition: all 0.3s;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.type-option:hover {
  border-color: #cbd5e0;
  transform: translateY(-2px);
}

.type-option.active {
  border-color: #6366f1;
  background: #f5f7ff;
  box-shadow: 0 4px 12px rgba(99, 102, 241, 0.15);
}

.type-icon {
  font-size: 2rem;
  margin-bottom: 10px;
}

.type-info {
  flex: 1;
}

.type-name {
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 5px;
  font-size: 1rem;
}

.type-desc {
  color: #6b7280;
  font-size: 0.85rem;
  line-height: 1.4;
}

/* 区块链选择器 */
.chain-selector {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 15px;
}

.chain-option {
  border: 2px solid #e5e7eb;
  border-radius: 12px;
  padding: 15px;
  cursor: pointer;
  transition: all 0.3s;
  display: flex;
  align-items: center;
  gap: 15px;
}

.chain-option:hover {
  border-color: #cbd5e0;
  transform: translateY(-2px);
}

.chain-option.active {
  border-color: #6366f1;
  background: #f5f7ff;
}

.chain-logo {
  width: 40px;
  height: 40px;
  flex-shrink: 0;
}

.chain-logo img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.chain-info {
  flex: 1;
}

.chain-name {
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 4px;
}

.chain-fee {
  color: #6b7280;
  font-size: 0.9rem;
}

/* 上链预览 */
.onchain-preview {
  background: #f8fafc;
  border-radius: 12px;
  padding: 20px;
  margin-top: 10px;
}

.onchain-preview h4 {
  margin: 0 0 15px 0;
  color: #374151;
  font-size: 1.1rem;
}

.preview-content {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.preview-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 0;
}

.preview-label {
  color: #6b7280;
  font-size: 0.9rem;
  min-width: 80px;
}

.preview-value {
  color: #374151;
  font-weight: 500;
  flex: 1;
  font-family: 'Courier New', monospace;
  font-size: 0.9rem;
}

.hash-value {
  color: #6366f1;
  word-break: break-all;
}

.copy-btn {
  padding: 6px 12px;
  background: #e0e7ff;
  color: #6366f1;
  border: none;
  border-radius: 6px;
  font-size: 0.85rem;
  cursor: pointer;
  transition: background 0.2s;
}

.copy-btn:hover {
  background: #c7d2fe;
}

/* 上链按钮 */
.onchain-btn {
  padding: 16px 32px;
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  color: white;
  border: none;
  border-radius: 12px;
  font-size: 1.1rem;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  transition: all 0.3s;
  margin-top: 10px;
}

.onchain-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(99, 102, 241, 0.3);
}

.onchain-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.loading-spinner {
  width: 20px;
  height: 20px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top-color: white;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}
/* 区块浏览器 */
.block-list {
  margin-bottom: 30px;
}

.list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.list-header h3 {
  margin: 0;
  color: #1f2937;
  font-size: 1.2rem;
}

.refresh-btn {
  width: 40px;
  height: 40px;
  border: 2px solid #e5e7eb;
  background: white;
  border-radius: 10px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.refresh-btn:hover {
  border-color: #6366f1;
  background: #f5f7ff;
  transform: rotate(180deg);
}

.refresh-icon {
  font-size: 1.2rem;
}

/* 区块卡片 */
.blocks-container {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 15px;
}

.block-card {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 18px;
  cursor: pointer;
  transition: all 0.3s;
}

.block-card:hover {
  background: white;
  border-color: #cbd5e0;
  transform: translateY(-2px);
  box-shadow: 0 6px 15px rgba(0, 0, 0, 0.08);
}

.block-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.block-number {
  font-weight: bold;
  color: #6366f1;
  font-size: 1.1rem;
}

.block-time {
  color: #64748b;
  font-size: 0.85rem;
}

.block-hash {
  font-family: 'Courier New', monospace;
  font-size: 0.9rem;
  color: #475569;
  background: #f1f5f9;
  padding: 6px 10px;
  border-radius: 6px;
  margin-bottom: 12px;
  word-break: break-all;
}

.block-stats {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.stat {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.stat-label {
  color: #64748b;
  font-size: 0.85rem;
}

.stat-value {
  color: #1f2937;
  font-weight: 500;
  font-size: 0.9rem;
}

.miner-address {
  font-family: 'Courier New', monospace;
  color: #8b5cf6;
}

/* 交易历史 */
.transaction-history {
  margin-top: 30px;
}

.transaction-history h3 {
  margin: 0 0 20px 0;
  color: #1f2937;
  font-size: 1.2rem;
}

.transactions-table {
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  overflow: hidden;
}

.table-header {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr 1fr;
  background: #f8fafc;
  padding: 15px 20px;
  border-bottom: 1px solid #e2e8f0;
}

.header-cell {
  font-weight: 600;
  color: #475569;
  font-size: 0.9rem;
}

.table-row {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr 1fr;
  padding: 15px 20px;
  border-bottom: 1px solid #f1f5f9;
  cursor: pointer;
  transition: background 0.2s;
}

.table-row:hover {
  background: #f8fafc;
}

.table-row:last-child {
  border-bottom: none;
}

.table-cell {
  display: flex;
  align-items: center;
  color: #475569;
  font-size: 0.9rem;
}

.hash-cell {
  font-family: 'Courier New', monospace;
  color: #6366f1;
}

.tx-type {
  padding: 4px 10px;
  border-radius: 20px;
  font-size: 0.85rem;
  font-weight: 500;
}

.tx-type.mint {
  background: #dbeafe;
  color: #1d4ed8;
}

.tx-type.transfer {
  background: #dcfce7;
  color: #15803d;
}

.status-badge {
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 0.85rem;
  font-weight: 500;
}

.status-badge.confirmed {
  background: #dcfce7;
  color: #15803d;
}

.status-badge.pending {
  background: #fef9c3;
  color: #a16207;
}

/* 数字证书区域 */
.certificate-section {
  background: white;
  border-radius: 20px;
  padding: 30px;
  margin-bottom: 40px;
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
}

.certificates-container {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 25px;
  margin-top: 25px;
}

.certificate-card {
  border: 1px solid #e2e8f0;
  border-radius: 16px;
  overflow: hidden;
  transition: all 0.3s;
}

.certificate-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.1);
  border-color: #cbd5e0;
}

.certificate-header {
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 25px;
  background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
  border-bottom: 1px solid #e2e8f0;
}

.certificate-badge {
  flex-shrink: 0;
  width: 60px;
  height: 60px;
  background: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.badge-icon {
  font-size: 2rem;
}

.certificate-info {
  flex: 1;
}

.certificate-title {
  margin: 0 0 8px 0;
  color: #1f2937;
  font-size: 1.2rem;
  font-weight: 600;
}

.certificate-desc {
  margin: 0;
  color: #64748b;
  font-size: 0.95rem;
}

.certificate-body {
  padding: 25px;
}

.certificate-details {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 20px;
}

.detail-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.detail-label {
  color: #64748b;
  font-size: 0.9rem;
  min-width: 80px;
}

.detail-value {
  color: #374151;
  font-weight: 500;
  font-size: 0.9rem;
}

.detail-value.verified {
  color: #10b981;
  display: flex;
  align-items: center;
  gap: 6px;
}

.detail-value.pending {
  color: #f59e0b;
  display: flex;
  align-items: center;
  gap: 6px;
}

.verify-icon {
  font-size: 1rem;
}

.certificate-actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.certificate-actions button {
  padding: 8px 16px;
  border: none;
  border-radius: 8px;
  font-size: 0.9rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  flex: 1;
  min-width: 80px;
}

.view-btn {
  background: #e0e7ff;
  color: #6366f1;
}

.view-btn:hover {
  background: #c7d2fe;
}

.share-btn {
  background: #f0f9ff;
  color: #0284c7;
}

.share-btn:hover {
  background: #e0f2fe;
}

.verify-btn {
  background: #fefce8;
  color: #a16207;
}

.verify-btn:hover {
  background: #fef9c3;
}

/* 智能合约区域 */
.smart-contract-section {
  background: white;
  border-radius: 20px;
  padding: 30px;
  margin-bottom: 40px;
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
}

.contract-container {
  margin-top: 25px;
}

.contract-info {
  background: #f8fafc;
  border-radius: 16px;
  padding: 25px;
  margin-bottom: 30px;
}

.contract-address {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 20px;
  flex-wrap: wrap;
}

.address-label {
  color: #64748b;
  font-size: 0.95rem;
}

.address-value {
  flex: 1;
  font-family: 'Courier New', monospace;
  color: #374151;
  font-weight: 500;
  word-break: break-all;
}

.contract-stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
}

.contract-stats .stat-item {
  text-align: center;
  padding: 15px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
}

.contract-stats .stat-value {
  font-size: 2rem;
  font-weight: bold;
  color: #6366f1;
  margin-bottom: 5px;
}

.contract-stats .stat-label {
  color: #64748b;
  font-size: 0.9rem;
}

.contract-actions {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 25px;
}

@media (max-width: 768px) {
  .contract-actions {
    grid-template-columns: 1fr;
  }
}

.action-card {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 16px;
  padding: 25px;
  text-align: center;
  transition: all 0.3s;
}

.action-card:hover {
  background: white;
  border-color: #cbd5e0;
  transform: translateY(-4px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
}

.action-icon {
  font-size: 3rem;
  margin-bottom: 15px;
}

.action-card h3 {
  margin: 0 0 10px 0;
  color: #1f2937;
  font-size: 1.2rem;
}

.action-card p {
  color: #64748b;
  margin: 0 0 20px 0;
  font-size: 0.95rem;
}

.action-btn {
  padding: 10px 24px;
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  color: white;
  border: none;
  border-radius: 8px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s;
  width: 100%;
}

.action-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(99, 102, 241, 0.3);
}

/* 上链结果弹窗 */
.result-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(15, 23, 42, 0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 20px;
  backdrop-filter: blur(10px);
}

.modal-content {
  background: white;
  border-radius: 20px;
  padding: 40px;
  max-width: 500px;
  width: 100%;
  text-align: center;
  animation: modalSlideUp 0.4s ease;
}

@keyframes modalSlideUp {
  from {
    opacity: 0;
    transform: translateY(40px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.modal-icon {
  font-size: 4rem;
  margin-bottom: 20px;
}

.modal-icon.success {
  color: #10b981;
}

.result-message {
  color: #1f2937;
  font-size: 1.1rem;
  margin: 0 0 25px 0;
  line-height: 1.5;
}

.result-details {
  background: #f8fafc;
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 25px;
  text-align: left;
}

.result-details .detail {
  margin-bottom: 12px;
  display: flex;
  gap: 10px;
  align-items: flex-start;
}

.result-details .detail:last-child {
  margin-bottom: 0;
}

.result-details .label {
  color: #64748b;
  font-size: 0.9rem;
  min-width: 80px;
}

.result-details .value {
  color: #374151;
  font-weight: 500;
  font-size: 0.9rem;
  word-break: break-all;
}

.modal-actions {
  display: flex;
  gap: 15px;
}

.btn-view {
  flex: 1;
  padding: 12px 24px;
  background: #6366f1;
  color: white;
  border: none;
  border-radius: 10px;
  font-weight: 500;
  cursor: pointer;
  transition: background 0.3s;
}

.btn-view:hover {
  background: #4f46e5;
}

.btn-close {
  flex: 1;
  padding: 12px 24px;
  background: #f1f5f9;
  color: #475569;
  border: none;
  border-radius: 10px;
  font-weight: 500;
  cursor: pointer;
  transition: background 0.3s;
}

.btn-close:hover {
  background: #e2e8f0;
}

/* 网络状态指示器 */
.network-indicator {
  position: fixed;
  bottom: 20px;
  right: 20px;
  padding: 10px 15px;
  border-radius: 50px;
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.9rem;
  z-index: 100;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.network-indicator.connected {
  background: rgba(16, 185, 129, 0.1);
  color: #10b981;
}

.network-indicator.connecting {
  background: rgba(245, 158, 11, 0.1);
  color: #f59e0b;
}

.network-indicator.disconnected {
  background: rgba(239, 68, 68, 0.1);
  color: #ef4444;
}

.indicator-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.network-indicator.connected .indicator-dot {
  background: #10b981;
}

.network-indicator.connecting .indicator-dot {
  background: #f59e0b;
}

.network-indicator.disconnected .indicator-dot {
  background: #ef4444;
}

.indicator-text {
  font-weight: 500;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .page-header h1 {
    font-size: 2.2rem;
  }
  
  .subtitle {
    font-size: 1rem;
  }
  
  .blockchain-overview {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .type-options {
    grid-template-columns: 1fr;
  }
  
  .chain-selector {
    grid-template-columns: 1fr;
  }
  
  .blocks-container {
    grid-template-columns: 1fr;
  }
  
  .table-header,
  .table-row {
    grid-template-columns: 1fr;
    gap: 10px;
  }
  
  .certificates-container {
    grid-template-columns: 1fr;
  }
  
  .contract-stats {
    grid-template-columns: 1fr;
  }
  
  .modal-actions {
    flex-direction: column;
  }
}

@media (max-width: 480px) {
  .blockchain-overview {
    grid-template-columns: 1fr;
  }
  
  .overview-card {
    flex-direction: column;
    text-align: center;
    gap: 15px;
  }
  
  .certificate-header {
    flex-direction: column;
    text-align: center;
    gap: 15px;
  }
}
</style>