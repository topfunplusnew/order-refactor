<template>
  <div class="login">
    <el-form ref="loginRef" :model="loginForm" :rules="loginRules" class="login-form">
      <div class="form-content">
        <h3 class="title">用 户 登 录</h3>
        <el-form-item prop="username" class="form-item-custom">
          <label class="input-label">用户名</label>
          <el-input
            v-model="loginForm.username"
            type="text"
            size="large"
            auto-complete="off"
            placeholder=""
            class="custom-input"
          >
            <template #prefix><svg-icon icon-class="user" class="el-input__icon input-icon" /></template>
          </el-input>
        </el-form-item>
        <el-form-item prop="password" class="form-item-custom">
          <label class="input-label">密 码</label>
          <el-input
            v-model="loginForm.password"
            type="password"
            size="large"
            auto-complete="off"
            placeholder=""
            class="custom-input"
            @keyup.enter="handleLogin"
          >
            <template #prefix><svg-icon icon-class="password" class="el-input__icon input-icon" /></template>
          </el-input>
        </el-form-item>
        <el-form-item style="width:100%; margin-top: 25px;">
          <el-button
            :loading="loading"
            size="large"
            type="primary"
            class="login-button"
            @click.prevent="handleLogin"
          >
            <span v-if="!loading">登 录</span>
            <span v-else>登录中...</span>
          </el-button>
          <div style="float: right;" v-if="register">
            <router-link class="link-type" :to="'/register'">立即注册</router-link>
          </div>
        </el-form-item>
      </div>
      <div class="form-accent"></div>
    </el-form>
    <!--  底部  -->
    <div class="el-login-footer">
      <span></span>
    </div>
  </div>
</template>

<script setup>
import Cookies from "js-cookie"
import { encrypt, decrypt } from "@/utils/jsencrypt"
import useUserStore from '@/store/modules/user'

const title = import.meta.env.VITE_APP_TITLE
const userStore = useUserStore()
const route = useRoute()
const router = useRouter()
const { proxy } = getCurrentInstance()

const loginForm = ref({
  username: "admin",
  password: "admin123"
})

const loginRules = {
  username: [{ required: true, trigger: "blur", message: "请输入您的账号" }],
  password: [{ required: true, trigger: "blur", message: "请输入您的密码" }]
}

const loading = ref(false)
// 注册开关
const register = ref(false)
const redirect = ref(undefined)

watch(route, (newRoute) => {
    redirect.value = newRoute.query && newRoute.query.redirect
}, { immediate: true })

function handleLogin() {
  proxy.$refs.loginRef.validate(valid => {
    if (valid) {
      loading.value = true
      // 默认记住密码，设置 cookie 过期时间为 9999 天
      Cookies.set("username", loginForm.value.username, { expires: 9999 })
      Cookies.set("password", encrypt(loginForm.value.password), { expires: 9999 })
      // 调用action的登录方法
      userStore.login(loginForm.value).then(() => {
        const query = route.query
        const otherQueryParams = Object.keys(query).reduce((acc, cur) => {
          if (cur !== "redirect") {
            acc[cur] = query[cur]
          }
          return acc
        }, {})
        router.push({ path: redirect.value || "/", query: otherQueryParams })
      }).catch(() => {
        loading.value = false
      })
    }
  })
}

function getCookie() {
  const username = Cookies.get("username")
  const password = Cookies.get("password")
  loginForm.value = {
    username: username === undefined ? loginForm.value.username : username,
    password: password === undefined ? loginForm.value.password : decrypt(password)
  }
}

getCookie()
</script>

<style lang='scss' scoped>
.login {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  background: linear-gradient(to right, #87CEEB, #4A90E2);
  position: relative;
}

.login-form {
  border-radius: 4px;
  background: #ffffff;
  width: 450px;
  min-height: 500px;
  padding: 0;
  z-index: 1;
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.12);
  display: flex;
  position: relative;
  overflow: hidden;
}

.form-content {
  flex: 1;
  padding: 40px 35px 40px 40px;
}

.form-accent {
  width: 6px;
  background: #4A90E2;
  flex-shrink: 0;
}

.title {
  margin: 0 0 35px 0;
  text-align: left;
  color: #4A90E2;
  font-size: 24px;
  font-weight: 600;
  letter-spacing: 1px;
  text-transform: uppercase;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
}

.form-item-custom {
  margin-bottom: 25px;
  
  :deep(.el-form-item__content) {
    display: flex;
    flex-direction: column;
  }
  
  :deep(.el-form-item__error) {
    padding-top: 5px;
  }
}

.input-label {
  display: block;
  margin-bottom: 8px;
  color: #999;
  font-size: 12px;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
}

.custom-input {
  :deep(.el-input__wrapper) {
    background-color: #f5f5f5;
    border: 1px solid #e0e0e0;
    border-radius: 4px;
    box-shadow: none;
    padding: 0 15px;
    height: 45px;
    
    &:hover {
      border-color: #d0d0d0;
    }
    
    &.is-focus {
      border-color: #4A90E2;
      box-shadow: 0 0 0 1px #4A90E2;
    }
  }
  
  :deep(.el-input__inner) {
    height: 45px;
    line-height: 45px;
    color: #333;
    font-size: 14px;
  }
  
  :deep(.el-input__prefix) {
    left: 15px;
  }
}

.input-icon {
  height: 18px;
  width: 18px;
  color: #999;
}

.login-button {
  width: 100%;
  height: 50px;
  background-color: #4A90E2 !important;
  border: none !important;
  border-radius: 4px;
  color: #ffffff !important;
  font-size: 16px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 1px;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  transition: background-color 0.3s ease;
  
  &:hover {
    background-color: #357ABD !important;
  }
  
  &:active {
    background-color: #2E6DA4 !important;
  }
  
  :deep(.el-loading-spinner) {
    .circular {
      color: #ffffff;
    }
  }
}

.login-tip {
  font-size: 13px;
  text-align: center;
  color: #bfbfbf;
}

.el-login-footer {
  height: 40px;
  line-height: 40px;
  position: fixed;
  bottom: 0;
  width: 100%;
  text-align: center;
  color: #fff;
  font-family: Arial;
  font-size: 12px;
  letter-spacing: 1px;
}
</style>
