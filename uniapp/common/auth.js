// uniapp/common/auth.js
// 简单的登录状态与用户信息管理，保持与 Vue3 前端结构一致

const USER_INFO_KEY = 'userInfo'
const TOKEN_KEY = 'token'
const ROLE_KEY = 'role'

export function setUserSession(data) {
  if (!data) return
  const userInfo = data.userInfo || data
  const token = data.token || userInfo.token || ''
  const role = userInfo.roleCode || data.roleCode || ''

  try {
    uni.setStorageSync(USER_INFO_KEY, userInfo)
    uni.setStorageSync(TOKEN_KEY, token)
    uni.setStorageSync(ROLE_KEY, role)
  } catch (e) {
    console.error('保存用户信息失败', e)
  }
}

export function getUserInfo() {
  try {
    return uni.getStorageSync(USER_INFO_KEY) || null
  } catch (e) {
    return null
  }
}

export function getToken() {
  try {
    return uni.getStorageSync(TOKEN_KEY) || ''
  } catch (e) {
    return ''
  }
}

export function getRole() {
  try {
    return uni.getStorageSync(ROLE_KEY) || ''
  } catch (e) {
    return ''
  }
}

export function isLoggedIn() {
  return !!getToken()
}

export function clearUserSession() {
  try {
    uni.removeStorageSync(USER_INFO_KEY)
    uni.removeStorageSync(TOKEN_KEY)
    uni.removeStorageSync(ROLE_KEY)
  } catch (e) {
    console.error('清除用户信息失败', e)
  }
}


