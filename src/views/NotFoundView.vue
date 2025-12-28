<template>
  <div style="text-align: center; padding: 100px;">
    <h1>404 - 页面未找到</h1>
    <p>抱歉，您访问的页面不存在</p >
    <button @click="goHome" style="padding: 10px 20px; margin-top: 20px;">
      返回首页
    </button>
  </div>
</template>

<script>
export default {
  methods: {
    goHome() {
      this.$router.push('/home')
    }
  }
}
</script>