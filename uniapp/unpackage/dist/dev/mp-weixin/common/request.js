"use strict";
const common_vendor = require("./vendor.js");
const BASE_URL = "http://localhost:1235/api";
function getToken() {
  try {
    return common_vendor.index.getStorageSync("token") || "";
  } catch (e) {
    return "";
  }
}
function request(method, url, data = {}, options = {}) {
  const {
    showDefaultMsg = true,
    successMsg = "",
    errorMsg = "",
    onSuccess,
    onError,
    header = {}
  } = options;
  return new Promise((resolve, reject) => {
    const token = getToken();
    const finalHeader = {
      "Content-Type": "application/json;charset=utf-8",
      ...header
    };
    if (token) {
      finalHeader["token"] = token;
    }
    common_vendor.index.request({
      url: BASE_URL + url,
      method,
      data,
      header: finalHeader,
      success(res) {
        const body = res.data || {};
        const code = body.code;
        if (code === "200") {
          try {
            if (successMsg) {
              showDefaultMsg && common_vendor.index.showToast({ title: successMsg, icon: "success" });
            } else if (showDefaultMsg && method !== "GET") {
              common_vendor.index.showToast({ title: "操作成功", icon: "success" });
            }
            typeof onSuccess === "function" && onSuccess(body.data);
          } catch (e) {
            console.error("Success handler error:", e);
          }
          resolve(body.data);
        } else {
          let message = body.msg || "请求失败";
          switch (code) {
            case "401":
              message = "未登录或登录已过期，请重新登录";
              break;
            case "403":
              message = "没有权限进行此操作";
              break;
            case "404":
              message = "请求的资源不存在";
              break;
            case "500":
              message = "服务器内部错误";
              break;
            default:
              message = body.msg || `请求失败(${code})`;
          }
          if (showDefaultMsg) {
            common_vendor.index.showToast({ title: errorMsg || message, icon: "none" });
          }
          const errObj = {
            code,
            message,
            data: body.data,
            type: "business"
          };
          try {
            typeof onError === "function" && onError(errObj);
          } catch (e) {
            console.error("Error callback error:", e);
          }
          reject(errObj);
        }
      },
      fail(err) {
        let message = errorMsg || "网络请求失败，请稍后重试";
        if (showDefaultMsg) {
          common_vendor.index.showToast({ title: message, icon: "none" });
        }
        const errObj = {
          code: err.errno,
          message: err.errMsg || message,
          data: null,
          type: "http",
          originalError: err
        };
        try {
          typeof onError === "function" && onError(errObj);
        } catch (e) {
          console.error("Error callback error:", e);
        }
        reject(errObj);
      }
    });
  });
}
const request$1 = {
  get(url, params = {}, options = {}) {
    return request("GET", url, params, options);
  },
  post(url, data = {}, options = {}) {
    return request("POST", url, data, options);
  },
  put(url, data = {}, options = {}) {
    return request("PUT", url, data, options);
  },
  delete(url, data = {}, options = {}) {
    return request("DELETE", url, data, options);
  }
};
exports.request = request$1;
