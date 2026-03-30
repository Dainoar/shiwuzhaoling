// 日期时间格式化工具类

/**
 * 格式化日期时间为 YYYY-MM-DD HH:mm:ss
 * @param {String|Date|Number} dateTime - 日期时间（字符串、Date对象或时间戳）
 * @returns {String} 格式化后的日期时间字符串
 */
export function formatDateTime(dateTime) {
  if (!dateTime) return ''
  
  try {
    let date
    
    // 如果是字符串
    if (typeof dateTime === 'string') {
      // 兼容 iOS：将 2026-02-09 20:22:40 转成 2026/02/09 20:22:40
      const normalized = dateTime.replace(/-/g, '/').replace('T', ' ')
      date = new Date(normalized)
    } 
    // 如果是数字（时间戳）
    else if (typeof dateTime === 'number') {
      date = new Date(dateTime)
    }
    // 如果已经是Date对象
    else if (dateTime instanceof Date) {
      date = dateTime
    }
    // 其他类型，尝试转换
    else {
      date = new Date(String(dateTime))
    }
    
    // 检查日期是否有效
    if (isNaN(date.getTime())) {
      console.warn('Invalid date:', dateTime)
      return ''
    }
    
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    const hours = String(date.getHours()).padStart(2, '0')
    const minutes = String(date.getMinutes()).padStart(2, '0')
    const seconds = String(date.getSeconds()).padStart(2, '0')
    
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`
  } catch (e) {
    console.error('formatDateTime error:', e, dateTime)
    return ''
  }
}

/**
 * 格式化日期为 YYYY-MM-DD
 * @param {String|Date|Number} dateTime - 日期时间
 * @returns {String} 格式化后的日期字符串
 */
export function formatDate(dateTime) {
  if (!dateTime) return ''
  
  try {
    let date
    
    // 如果是字符串
    if (typeof dateTime === 'string') {
      // 兼容 iOS：将 2026-02-09 转成 2026/02/09
      const normalized = dateTime.replace(/-/g, '/').replace('T', ' ')
      date = new Date(normalized)
    }
    // 如果是数字（时间戳）
    else if (typeof dateTime === 'number') {
      date = new Date(dateTime)
    }
    // 如果已经是Date对象
    else if (dateTime instanceof Date) {
      date = dateTime
    }
    // 其他类型，尝试转换
    else {
      date = new Date(String(dateTime))
    }
    
    // 检查日期是否有效
    if (isNaN(date.getTime())) {
      console.warn('Invalid date:', dateTime)
      return ''
    }
    
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    
    return `${year}-${month}-${day}`
  } catch (e) {
    console.error('formatDate error:', e, dateTime)
    return ''
  }
}

/**
 * 格式化为相对时间（如：刚刚、5分钟前、2小时前）
 * @param {String|Date|Number} dateTime - 日期时间
 * @returns {String} 相对时间字符串
 */
export function formatRelativeTime(dateTime) {
  if (!dateTime) return ''
  
  try {
    let date
    
    if (typeof dateTime === 'string') {
      const normalized = dateTime.replace(/-/g, '/').replace('T', ' ')
      date = new Date(normalized)
    } else if (typeof dateTime === 'number') {
      date = new Date(dateTime)
    } else if (dateTime instanceof Date) {
      date = dateTime
    } else {
      date = new Date(String(dateTime))
    }
    
    if (isNaN(date.getTime())) {
      return ''
    }
    
    const now = new Date()
    const diff = now.getTime() - date.getTime()
    const seconds = Math.floor(diff / 1000)
    const minutes = Math.floor(seconds / 60)
    const hours = Math.floor(minutes / 60)
    const days = Math.floor(hours / 24)
    
    if (seconds < 60) {
      return '刚刚'
    } else if (minutes < 60) {
      return `${minutes}分钟前`
    } else if (hours < 24) {
      return `${hours}小时前`
    } else if (days < 7) {
      return `${days}天前`
    } else {
      return formatDate(date)
    }
  } catch (e) {
    console.error('formatRelativeTime error:', e, dateTime)
    return ''
  }
}

/**
 * 格式化时间为 HH:mm
 * @param {String|Date|Number} dateTime - 日期时间
 * @returns {String} 格式化后的时间字符串
 */
export function formatTime(dateTime) {
  if (!dateTime) return ''
  
  try {
    let date
    
    if (typeof dateTime === 'string') {
      const normalized = dateTime.replace(/-/g, '/').replace('T', ' ')
      date = new Date(normalized)
    } else if (typeof dateTime === 'number') {
      date = new Date(dateTime)
    } else if (dateTime instanceof Date) {
      date = dateTime
    } else {
      date = new Date(String(dateTime))
    }
    
    if (isNaN(date.getTime())) {
      return ''
    }
    
    const hours = String(date.getHours()).padStart(2, '0')
    const minutes = String(date.getMinutes()).padStart(2, '0')
    
    return `${hours}:${minutes}`
  } catch (e) {
    console.error('formatTime error:', e, dateTime)
    return ''
  }
}

export default {
  formatDateTime,
  formatDate,
  formatRelativeTime,
  formatTime
}
