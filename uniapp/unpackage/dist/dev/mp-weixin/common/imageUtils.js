"use strict";
const common_vendor = require("./vendor.js");
const BASE_URL = "http://localhost:1235/api";
function getImageUrl(url) {
  if (!url)
    return "/static/logo.png";
  if (url.startsWith("http://") || url.startsWith("https://")) {
    return url;
  }
  return BASE_URL + url;
}
function getFirstImage(images) {
  if (!images)
    return "/static/logo.png";
  const list = images.split(",").filter(Boolean);
  if (!list.length)
    return "/static/logo.png";
  return getImageUrl(list[0]);
}
function uploadImage(filePath, onSuccess, onFail) {
  const token = common_vendor.index.getStorageSync("token") || "";
  common_vendor.index.uploadFile({
    url: BASE_URL + "/file/upload/img",
    filePath,
    name: "file",
    header: { token },
    success: (res) => {
      try {
        const data = JSON.parse(res.data || "{}");
        if (data.code === "200" && data.data) {
          typeof onSuccess === "function" && onSuccess(data.data);
        } else {
          common_vendor.index.showToast({ title: data.msg || "上传失败", icon: "none" });
          typeof onFail === "function" && onFail(data.msg || "上传失败");
        }
      } catch (e) {
        console.error("解析上传结果失败", e);
        common_vendor.index.showToast({ title: "上传失败", icon: "none" });
        typeof onFail === "function" && onFail("解析失败");
      }
    },
    fail: (err) => {
      console.error("上传失败", err);
      common_vendor.index.showToast({ title: "上传失败", icon: "none" });
      typeof onFail === "function" && onFail(err);
    }
  });
}
exports.getFirstImage = getFirstImage;
exports.getImageUrl = getImageUrl;
exports.uploadImage = uploadImage;
