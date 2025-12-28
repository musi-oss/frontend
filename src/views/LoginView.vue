<template>
  <div class="login-container">
    <div class="login-box">
      <h1>📚 智能图书馆</h1>
      <p class="subtitle">高校图书共享与推荐系统</p >
      
      <div class="form">
        <input 
          v-model="username" 
          placeholder="请输入学号/用户名" 
          class="input-field" 
        />
        <input 
          v-model="password" 
          type="password" 
          placeholder="请输入密码" 
          class="input-field" 
        />
        
        <button @click="login" class="login-btn">
          登录
        </button>
        
        <div class="links">
          <span @click="goToRegister" style="cursor: pointer; color: #667eea;">注册账号</span>
          <span> | </span>
          <span style="cursor: pointer; color: #667eea;">忘记密码？</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      username: '',
      password: ''
    }
  },
  methods: {
    login() {
      if (this.username && this.password) {
        localStorage.setItem('token', 'mock-token-' + Date.now())
        localStorage.setItem('user', JSON.stringify({
          name: this.username,
          role: 'student'
        }))
        
        alert('登录成功！')
        this.$router.push('/home')
      } else {
        alert('请输入用户名和密码')
      }
    },
    goToRegister() {
      this.$router.push('/register')
    }
  }
}
</script>

<style scoped>
.login-container {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.login-box {
  background: white;
  padding: 50px;
  border-radius: 10px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.2);
  text-align: center;
  width: 400px;
}

.login-box h1 {
  color: #2c3e50;
  margin-bottom: 10px;
  font-size: 28px;
}

.subtitle {
  color: #7f8c8d;
  margin-bottom: 30px;
  font-size: 14px;
}

.input-field {
  width: 100%;
  padding: 12px;
  margin: 10px 0;
  border: 1px solid #ddd;
  border-radius: 5px;
  font-size: 16px;
  box-sizing: border-box;
}

.input-field:focus {
  outline: none;
  border-color: #667eea;
}

.login-btn {
  width: 100%;
  padding: 12px;
  background: #667eea;
  color: white;
  border: none;
  border-radius: 5px;
  font-size: 16px;
  cursor: pointer;
  margin-top: 20px;
  transition: background 0.3s;
}

.login-btn:hover {
  background: #5a6fd8;
}

.links {
  margin-top: 20px;
  color: #666;
  font-size: 14px;
}
</style>