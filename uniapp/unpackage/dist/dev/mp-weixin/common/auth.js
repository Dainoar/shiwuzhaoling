"use strict";
const common_vendor = require("./vendor.js");
const USER_INFO_KEY = "userInfo";
const TOKEN_KEY = "token";
const ROLE_KEY = "role";
function setUserSession(data) {
  if (!data)
    return;
  const userInfo = data.userInfo || data;
  const token = data.token || userInfo.token || "";
  const role = userInfo.roleCode || data.roleCode || "";
  try {
    common_vendor.index.setStorageSync(USER_INFO_KEY, userInfo);
    common_vendor.index.setStorageSync(TOKEN_KEY, token);
    common_vendor.index.setStorageSync(ROLE_KEY, role);
  } catch (e) {
    console.error("保存用户信息失败", e);
  }
}
function getUserInfo() {
  try {
    return common_vendor.index.getStorageSync(USER_INFO_KEY) || null;
  } catch (e) {
    return null;
  }
}
function getToken() {
  try {
    return common_vendor.index.getStorageSync(TOKEN_KEY) || "";
  } catch (e) {
    return "";
  }
}
function isLoggedIn() {
  return !!getToken();
}
function clearUserSession() {
  try {
    common_vendor.index.removeStorageSync(USER_INFO_KEY);
    common_vendor.index.removeStorageSync(TOKEN_KEY);
    common_vendor.index.removeStorageSync(ROLE_KEY);
  } catch (e) {
    console.error("清除用户信息失败", e);
  }
}
exports.clearUserSession = clearUserSession;
exports.getUserInfo = getUserInfo;
exports.isLoggedIn = isLoggedIn;
exports.setUserSession = setUserSession;
