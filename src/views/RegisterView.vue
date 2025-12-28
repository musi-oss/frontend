<template>
  <div style="text-align: center; padding: 100px;">
    <h1>注册账号</h1>
    <div style="width: 300px; margin: 0 auto;">
      <input v-model="form.username" placeholder="用户名" style="width: 100%; padding: 10px; margin: 10px 0;" />
      <br>
      <input v-model="form.password" type="password" placeholder="密码" style="width: 100%; padding: 10px; margin: 10px 0;" />
      <br>
      <input v-model="form.email" placeholder="邮箱" style="width: 100%; padding: 10px; margin: 10px 0;" />
      <br>
      <input v-model="form.studentId" placeholder="学号" style="width: 100%; padding: 10px; margin: 10px 0;" />
      <br>
      <button @click="register" style="width: 100%; padding: 10px; background: green; color: white;">
        注册
      </button>
      <br>
      <button @click="goToLogin" style="width: 100%; padding: 10px; margin-top: 10px;">
        返回登录
      </button>
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      form: {
        username: '',
        password: '',
        email: '',
        studentId: ''
      }
    }
  },
  methods: {
    register() {
      if (this.form.username && this.form.password && this.form.email) {
        alert('注册成功！')
        this.$router.push('/login')
      } else {
        alert('请填写必填项')
      }
    },
    goToLogin() {
      this.$router.push('/login')
    }
  }
}
</script>