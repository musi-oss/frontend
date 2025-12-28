<template>
<div class="book-list-page">
<!-- 顶部搜索栏 -->
<div class="search-bar">
<input v-model="searchQuery" placeholder="🔍 搜索图书..." @keyup.enter="search"/>
<button @click="search">搜索</button>
<button @click="reset" class="reset-btn">重置</button>
</div>

<!-- 快速筛选 -->
<div class="quick-filters">
<button v-for="filter in filters" :key="filter.id" 
        :class="['filter-btn', {active: activeFilter===filter.id}]"
        @click="setFilter(filter.id)">
{{filter.icon}} {{filter.name}}
</button>
</div>

<!-- 视图切换 -->
<div class="view-controls">
<button :class="['view-btn', {active: viewMode==='grid'}]" @click="viewMode='grid'">
▦ 网格
</button>
<button :class="['view-btn', {active: viewMode==='list'}]" @click="viewMode='list'">
☰ 列表
</button>
</div>

<!-- 图书网格视图 -->
<div v-if="viewMode==='grid'" class="books-grid">
<div v-for="book in displayedBooks" :key="book.id" class="book-card">
<div class="book-cover">
< img :src="book.cover || getDefaultCover(book.category)" :alt="book.title"/>
<div class="book-badges">
<span v-if="book.isNew" class="badge new">NEW</span>
<span v-if="!book.available" class="badge borrowed">已借出</span>
</div>
</div>
<div class="book-info">
<h3 class="title">{{book.title}}</h3>
<p class="author">{{book.author}}</p >
<p class="category">{{book.category}}</p >
<div class="book-meta">
<span class="rating">⭐ {{book.rating}}</span>
<span class="borrow-count">📖 {{book.borrowCount}}</span>
</div>
<div class="actions">
<button @click="borrowBook(book.id)" :disabled="!book.available" 
        :class="['borrow-btn', {disabled: !book.available}]">
{{book.available ? '借阅' : '已借出'}}
</button>
<button @click="toggleFavorite(book.id)" class="fav-btn">
{{isFavorite(book.id) ? '❤️' : '🤍'}}
</button>
</div>
</div>
</div>
</div>

<!-- 列表视图 -->
<div v-if="viewMode==='list'" class="books-list">
<div class="list-header">
<div>图书</div>
<div>作者</div>
<div>状态</div>
<div>操作</div>
</div>
<div v-for="book in displayedBooks" :key="book.id" class="list-row">
<div class="book-cell">
< img :src="book.cover || getDefaultCover(book.category)" class="list-cover"/>
<div>
<h4>{{book.title}}</h4>
<p class="category">{{book.category}}</p >
</div>
</div>
<div>{{book.author}}</div>
<div>
<span :class="['status', book.available?'available':'unavailable']">
{{book.available?'可借':'已借'}}
</span>
</div>
<div>
<button @click="borrowBook(book.id)" :disabled="!book.available">
借阅
</button>
</div>
</div>
</div>

<!-- 分页 -->
<div class="pagination">
<button @click="prevPage" :disabled="currentPage===1">←</button>
<span>第{{currentPage}}/{{totalPages}}页</span>
<button @click="nextPage" :disabled="currentPage===totalPages">→</button>
</div>
</div>
</template>

<script>
export default {
data() {
return {
searchQuery: '',
activeFilter: 'all',
viewMode: 'grid',
currentPage: 1,
pageSize: 12,
filters: [
{id:'all', name:'全部', icon:'📚'},
{id:'available', name:'可借', icon:'✅'},
{id:'new', name:'新书', icon:'🆕'},
{id:'hot', name:'热门', icon:'🔥'},
{id:'tech', name:'技术', icon:'💻'}
],
books: [
{
id:1, title:'Vue.js 3设计与实现', author:'霍春阳', 
category:'前端开发', rating:9.2, borrowCount:156,
stock:3, available:true, isNew:true,
cover:'https://img1.doubanio.com/view/subject/s/public/s33895975.jpg'
},
{
id:2, title:'Spring Boot实战', author:'王松',
category:'后端开发', rating:8.7, borrowCount:98,
stock:2, available:true, isNew:false,
cover:'https://img9.doubanio.com/view/subject/s/public/s33895976.jpg'
},
{
id:3, title:'算法导论', author:'Thomas H. Cormen',
category:'算法', rating:9.5, borrowCount:203,
stock:0, available:false, isNew:false,
cover:'https://img1.doubanio.com/view/subject/s/public/s25648004.jpg'
},
{
id:4, title:'数据库系统概念', author:'Abraham Silberschatz',
category:'数据库', rating:9.0, borrowCount:87,
stock:4, available:true, isNew:true,
cover:'https://img9.doubanio.com/view/subject/s/public/s29185445.jpg'
},
{
id:5, title:'计算机网络', author:'谢希仁',
category:'网络技术', rating:8.5, borrowCount:124,
stock:2, available:true, isNew:false,
cover:'https://img1.doubanio.com/view/subject/s/public/s29631790.jpg'
},
{
id:6, title:'React设计原理', author:'卡颂',
category:'前端开发', rating:8.9, borrowCount:76,
stock:3, available:true, isNew:true,
cover:'https://img2.doubanio.com/view/subject/s/public/s33895977.jpg'
},
{
id:7, title:'Python编程', author:'Mark Lutz',
category:'编程语言', rating:9.1, borrowCount:189,
stock:1, available:true, isNew:false,
cover:'https://img3.doubanio.com/view/subject/s/public/s29631785.jpg'
},
{
id:8, title:'深入理解计算机系统', author:'Randal E. Bryant',
category:'计算机基础', rating:9.4, borrowCount:167,
stock:0, available:false, isNew:false,
cover:'https://img9.doubanio.com/view/subject/s/public/s29185446.jpg'
}
]
}
},
computed: {
filteredBooks() {
let books = this.books
if (this.searchQuery) {
const query = this.searchQuery.toLowerCase()
books = books.filter(b =>
b.title.toLowerCase().includes(query) ||
b.author.toLowerCase().includes(query) ||
b.category.toLowerCase().includes(query)
)
}
if (this.activeFilter === 'available') books = books.filter(b => b.available)
if (this.activeFilter === 'new') books = books.filter(b => b.isNew)
if (this.activeFilter === 'hot') books = books.filter(b => b.borrowCount > 100)
if (this.activeFilter === 'tech') books = books.filter(b => 
['前端开发','后端开发','编程语言'].includes(b.category))
return books
},
displayedBooks() {
const start = (this.currentPage - 1) * this.pageSize
const end = start + this.pageSize
return this.filteredBooks.slice(start, end)
},
totalPages() {
return Math.ceil(this.filteredBooks.length / this.pageSize)
}
},
methods: {
search() {
this.currentPage = 1
},
reset() {
this.searchQuery = ''
this.activeFilter = 'all'
this.currentPage = 1
},
setFilter(filterId) {
this.activeFilter = filterId
this.currentPage = 1
},
prevPage() {
if (this.currentPage > 1) this.currentPage--
},
nextPage() {
if (this.currentPage < this.totalPages) this.currentPage++
},
borrowBook(id) {
const book = this.books.find(b => b.id === id)
if (book && book.available && book.stock > 0) {
book.stock--
book.available = book.stock > 0
book.borrowCount++
alert(`成功借阅《${book.title}》`)
} else {
alert('图书已借完')
}
},
isFavorite(id) {
const favs = JSON.parse(localStorage.getItem('favorites') || '[]')
return favs.includes(id)
},
toggleFavorite(id) {
let favs = JSON.parse(localStorage.getItem('favorites') || '[]')
if (favs.includes(id)) {
favs = favs.filter(favId => favId !== id)
alert('已取消收藏')
} else {
favs.push(id)
alert('已加入收藏')
}
localStorage.setItem('favorites', JSON.stringify(favs))
},
getDefaultCover(category) {
const covers = {
'前端开发': 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
'后端开发': 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
'算法': 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
'数据库': 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
'网络技术': 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
'编程语言': 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)'
}
return covers[category] || 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
}
}
}
</script>

<style scoped>
.book-list-page {
padding: 15px;
max-width: 1200px;
margin: 0 auto;
}

/* 搜索栏 */
.search-bar {
display: flex;
gap: 10px;
margin-bottom: 15px;
padding: 10px;
background: white;
border-radius: 8px;
box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.search-bar input {
flex: 1;
padding: 8px 12px;
border: 1px solid #ddd;
border-radius: 4px;
font-size: 14px;
}

.search-bar button {
padding: 8px 15px;
background: #667eea;
color: white;
border: none;
border-radius: 4px;
cursor: pointer;
font-size: 14px;
}

.reset-btn {
background: #f0f2f5;
color: #666;
}

/* 快速筛选 */
.quick-filters {
display: flex;
gap: 8px;
margin-bottom: 15px;
overflow-x: auto;
padding-bottom: 5px;
}

.filter-btn {
padding: 6px 12px;
border: 1px solid #ddd;
background: white;
border-radius: 20px;
font-size: 13px;
cursor: pointer;
white-space: nowrap;
}

.filter-btn.active {
background: #667eea;
color: white;
border-color: #667eea;
}

/* 视图切换 */
.view-controls {
display: flex;
gap: 5px;
margin-bottom: 15px;
}

.view-btn {
padding: 6px 12px;
border: 1px solid #ddd;
background: white;
border-radius: 4px;
font-size: 13px;
cursor: pointer;
}

.view-btn.active {
background: #f0f4ff;
border-color: #667eea;
color: #667eea;
}

/* 网格视图 */
.books-grid {
display: grid;
grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
gap: 15px;
}

.book-card {
background: white;
border-radius: 8px;
overflow: hidden;
box-shadow: 0 2px 8px rgba(0,0,0,0.1);
transition: transform 0.3s;
cursor: pointer;
}

.book-card:hover {
transform: translateY(-3px);
box-shadow: 0 4px 12px rgba(0,0,0,0.15);
}

.book-cover {
position: relative;
height: 160px;
overflow: hidden;
}

.book-cover img {
width: 100%;
height: 100%;
object-fit: cover;
}

.book-badges {
position: absolute;
top: 8px;
right: 8px;
display: flex;
gap: 5px;
}

.badge {
padding: 3px 8px;
border-radius: 4px;
font-size: 10px;
font-weight: bold;
color: white;
}

.new {
background: #f5222d;
}

.borrowed {
background: #666;
}

.book-info {
padding: 12px;
}

.title {
margin: 0 0 5px 0;
font-size: 14px;
line-height: 1.3;
color: #333;
overflow: hidden;
text-overflow: ellipsis;
display: -webkit-box;
-webkit-line-clamp: 2;
-webkit-box-orient: vertical;
}

.author, .category {
margin: 3px 0;
font-size: 12px;
color: #666;
}

.book-meta {
display: flex;
justify-content: space-between;
margin: 8px 0;
font-size: 11px;
color: #888;
}

.actions {
display: flex;
gap: 8px;
}

.borrow-btn {
flex: 1;
padding: 6px;
background: #667eea;
color: white;
border: none;
border-radius: 4px;
font-size: 12px;
cursor: pointer;
}

.borrow-btn.disabled {
background: #d9d9d9;
cursor: not-allowed;
}

.fav-btn {
width: 32px;
background: #f0f2f5;
border: 1px solid #ddd;
border-radius: 4px;
cursor: pointer;
}

/* 列表视图 */
.books-list {
background: white;
border-radius: 8px;
overflow: hidden;
box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.list-header {
display: grid;
grid-template-columns: 3fr 1fr 1fr 1fr;
padding: 12px 15px;
background: #f8f9fa;
font-weight: bold;
font-size: 13px;
color: #333;
border-bottom: 1px solid #eee;
}

.list-row {
display: grid;
grid-template-columns: 3fr 1fr 1fr 1fr;
padding: 12px 15px;
border-bottom: 1px solid #f0f0f0;
cursor: pointer;
transition: background 0.2s;
}

.list-row:hover {
background: #f9f9f9;
}

.book-cell {
display: flex;
align-items: center;
gap: 10px;
}

.list-cover {
width: 40px;
height: 40px;
border-radius: 4px;
overflow: hidden;
}

.list-cover img {
width: 100%;
height: 100%;
object-fit: cover;
}

.book-cell h4 {
margin: 0;
font-size: 14px;
color: #333;
}

.book-cell .category {
margin: 2px 0;
font-size: 11px;
color: #999;
}

.status {
padding: 3px 8px;
border-radius: 10px;
font-size: 11px;
font-weight: bold;
}

.available {
background: #e6f7ff;
color: #1890ff;
}

.unavailable {
background: #fff2e8;
color: #fa8c16;
}

.list-row button {
padding: 4px 10px;
background: #667eea;
color: white;
border: none;
border-radius: 3px;
font-size: 12px;
cursor: pointer;
}

/* 分页 */
.pagination {
display: flex;
justify-content: center;
align-items: center;
gap: 15px;
margin-top: 20px;
padding: 12px;
background: white;
border-radius: 8px;
box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.pagination button {
padding: 6px 12px;
border: 1px solid #ddd;
background: white;
border-radius: 4px;
cursor: pointer;
}

.pagination button:disabled {
opacity: 0.5;
cursor: not-allowed;
}

/* 空状态 */
.empty-state {
text-align: center;
padding: 40px 20px;
color: #999;
}

.empty-state img {
font-size: 60px;
margin-bottom: 15px;
}
</style>