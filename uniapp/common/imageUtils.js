// 图片URL处理工具类
// 统一处理本地存储和OSS存储的图片URL

const BASE_URL = 'http://localhost:1235/api'

/**
 * 获取完整的图片URL
 * @param {String} url - 图片路径或URL
 * @returns {String} 完整的图片URL
 */
export function getImageUrl(url) {
  if (!url) return '/static/logo.png'
  
  // 已经是完整的HTTP/HTTPS URL（OSS模式）
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url
  }
  
  // 相对路径（本地模式），拼接后端地址
  return BASE_URL + url
}

/**
 * 从逗号分隔的图片字符串中获取第一张图片URL
 * @param {String} images - 逗号分隔的图片路径字符串
 * @returns {String} 第一张图片的完整URL
 */
export function getFirstImage(images) {
  if (!images) return '/static/logo.png'
  
  const list = images.split(',').filter(Boolean)
  if (!list.length) return '/static/logo.png'
  
  return getImageUrl(list[0])
}

/**
 * 将逗号分隔的图片字符串转换为完整URL数组
 * @param {String} images - 逗号分隔的图片路径字符串
 * @returns {Array} 完整URL数组
 */
export function getImageList(images) {
  if (!images) return []
  
  return images
    .split(',')
    .filter(Boolean)
    .map(url => getImageUrl(url))
}

/**
 * 预览图片
 * @param {String} images - 逗号分隔的图片路径字符串
 * @param {Number} current - 当前预览的图片索引
 */
export function previewImages(images, current = 0) {
  const urls = getImageList(images)
  if (!urls.length) return
  
  uni.previewImage({
    urls,
    current: current < urls.length ? urls[current] : urls[0]
  })
}

/**
 * 上传图片到服务器
 * @param {String} filePath - 本地图片路径
 * @param {Function} onSuccess - 成功回调，参数为服务器返回的图片路径
 * @param {Function} onFail - 失败回调
 */
export function uploadImage(filePath, onSuccess, onFail) {
  const token = uni.getStorageSync('token') || ''
  
  uni.uploadFile({
    url: BASE_URL + '/file/upload/img',
    filePath,
    name: 'file',
    header: { token },
    success: (res) => {
      try {
        const data = JSON.parse(res.data || '{}')
        if (data.code === '200' && data.data) {
          // 返回服务器返回的路径（可能是相对路径或OSS完整URL）
          typeof onSuccess === 'function' && onSuccess(data.data)
        } else {
          uni.showToast({ title: data.msg || '上传失败', icon: 'none' })
          typeof onFail === 'function' && onFail(data.msg || '上传失败')
        }
      } catch (e) {
        console.error('解析上传结果失败', e)
        uni.showToast({ title: '上传失败', icon: 'none' })
        typeof onFail === 'function' && onFail('解析失败')
      }
    },
    fail: (err) => {
      console.error('上传失败', err)
      uni.showToast({ title: '上传失败', icon: 'none' })
      typeof onFail === 'function' && onFail(err)
    }
  })
}

export default {
  getImageUrl,
  getFirstImage,
  getImageList,
  previewImages,
  uploadImage
}
