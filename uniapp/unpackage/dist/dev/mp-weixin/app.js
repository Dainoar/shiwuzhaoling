"use strict";
Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
const common_vendor = require("./common/vendor.js");
const common_imageUtils = require("./common/imageUtils.js");
const common_dateUtils = require("./common/dateUtils.js");
if (!Math) {
  "./pages/index/index.js";
  "./pages/auth/login.js";
  "./pages/auth/register.js";
  "./pages/lost/index.js";
  "./pages/lost/detail.js";
  "./pages/lost/publish.js";
  "./pages/found/index.js";
  "./pages/found/detail.js";
  "./pages/found/publish.js";
  "./pages/notification/index.js";
  "./pages/claim/index.js";
  "./pages/claim/audit.js";
  "./pages/profile/index.js";
  "./pages/profile/info.js";
  "./pages/profile/my-publish.js";
}
const _sfc_main = {
  onLaunch: function() {
    console.log("App Launch");
  },
  onShow: function() {
    console.log("App Show");
  },
  onHide: function() {
    console.log("App Hide");
  }
};
function createApp() {
  const app = common_vendor.createSSRApp(_sfc_main);
  app.config.globalProperties.$getImageUrl = common_imageUtils.getImageUrl;
  app.config.globalProperties.$getFirstImage = common_imageUtils.getFirstImage;
  app.config.globalProperties.$formatDate = common_dateUtils.formatDate;
  app.config.globalProperties.$formatDateTime = common_dateUtils.formatDateTime;
  app.config.globalProperties.$formatRelativeTime = common_dateUtils.formatRelativeTime;
  return {
    app
  };
}
createApp().app.mount("#app");
exports.createApp = createApp;
