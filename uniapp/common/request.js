// uniapp/common/request.js
// 基于 uni.request 的请求封装，参考 vue3/src/utils/request.js 的 token 与接口风格

const BASE_URL = 'http://localhost:1235/api'

function getToken() {
  try {
    return uni.getStorageSync('token') || ''
  } catch (e) {
    return ''
  }
}

function request(method, url, data = {}, options = {}) {
  const {
    showDefaultMsg = true,
    successMsg = '',
    errorMsg = '',
    onSuccess,
    onError,
    header = {},
  } = options

  return new Promise((resolve, reject) => {
    const token = getToken()
    const finalHeader = {
      'Content-Type': 'application/json;charset=utf-8',
      ...header,
    }
    if (token) {
      // 与 SpringBoot 后端和 Vue3 保持一致：使用 token 头，不加 Bearer
      finalHeader['token'] = token
    }

    uni.request({
      url: BASE_URL + url,
      method,
      data,
      header: finalHeader,
      success(res) {
        const body = res.data || {}
        const code = body.code

        if (code === '200') {
          try {
            if (successMsg) {
              showDefaultMsg && uni.showToast({ title: successMsg, icon: 'success' })
            } else if (showDefaultMsg && method !== 'GET') {
              uni.showToast({ title: '操作成功', icon: 'success' })
            }

            typeof onSuccess === 'function' && onSuccess(body.data)
          } catch (e) {
            console.error('Success handler error:', e)
          }
          resolve(body.data)
        } else {
          let message = body.msg || '请求失败'
          switch (code) {
            case '401':
              message = '未登录或登录已过期，请重新登录'
              break
            case '403':
              message = '没有权限进行此操作'
              break
            case '404':
              message = '请求的资源不存在'
              break
            case '500':
              message = '服务器内部错误'
              break
            default:
              message = body.msg || `请求失败(${code})`
          }

          if (showDefaultMsg) {
            uni.showToast({ title: errorMsg || message, icon: 'none' })
          }

          const errObj = {
            code,
            message,
            data: body.data,
            type: 'business',
          }
          try {
            typeof onError === 'function' && onError(errObj)
          } catch (e) {
            console.error('Error callback error:', e)
          }
          reject(errObj)
        }
      },
      fail(err) {
        let message = errorMsg || '网络请求失败，请稍后重试'

        if (showDefaultMsg) {
          uni.showToast({ title: message, icon: 'none' })
        }

        const errObj = {
          code: err.errno,
          message: err.errMsg || message,
          data: null,
          type: 'http',
          originalError: err,
        }
        try {
          typeof onError === 'function' && onError(errObj)
        } catch (e) {
          console.error('Error callback error:', e)
        }
        reject(errObj)
      },
    })
  })
}

export default {
  get(url, params = {}, options = {}) {
    return request('GET', url, params, options)
  },
  post(url, data = {}, options = {}) {
    return request('POST', url, data, options)
  },
  put(url, data = {}, options = {}) {
    return request('PUT', url, data, options)
  },
  delete(url, data = {}, options = {}) {
    // uni.request 的 DELETE 也可以带 body
    return request('DELETE', url, data, options)
  },
}


