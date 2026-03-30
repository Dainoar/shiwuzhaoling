import App from './App'
import { getImageUrl, getFirstImage } from './common/imageUtils.js'
import { formatDate, formatDateTime, formatRelativeTime } from './common/dateUtils.js'

// #ifndef VUE3
import Vue from 'vue'
import './uni.promisify.adaptor'
Vue.config.productionTip = false

// 全局方法：获取完整图片URL
Vue.prototype.$getImageUrl = getImageUrl
Vue.prototype.$getFirstImage = getFirstImage

// 全局方法：日期格式化
Vue.prototype.$formatDate = formatDate
Vue.prototype.$formatDateTime = formatDateTime
Vue.prototype.$formatRelativeTime = formatRelativeTime

App.mpType = 'app'
const app = new Vue({
  ...App
})
app.$mount()
// #endif

// #ifdef VUE3
import { createSSRApp } from 'vue'
export function createApp() {
  const app = createSSRApp(App)
  
  // 全局方法：获取完整图片URL
  app.config.globalProperties.$getImageUrl = getImageUrl
  app.config.globalProperties.$getFirstImage = getFirstImage
  
  // 全局方法：日期格式化
  app.config.globalProperties.$formatDate = formatDate
  app.config.globalProperties.$formatDateTime = formatDateTime
  app.config.globalProperties.$formatRelativeTime = formatRelativeTime
  
  return {
    app
  }
}
// #endif