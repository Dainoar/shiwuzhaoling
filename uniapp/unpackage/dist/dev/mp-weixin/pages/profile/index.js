"use strict";
const common_vendor = require("../../common/vendor.js");
const common_request = require("../../common/request.js");
const common_auth = require("../../common/auth.js");
const _sfc_main = {
  data() {
    return {
      user: null
    };
  },
  computed: {
    roleText() {
      if (!this.user)
        return "";
      if (this.user.roleCode === "ADMIN")
        return "管理员";
      if (this.user.roleCode === "USER")
        return "普通用户";
      return "用户";
    },
    avatarUrl() {
      if (!this.user || !this.user.avatar)
        return "";
      if (this.user.avatar.startsWith("http"))
        return this.user.avatar;
      const base = "http://localhost:1235/api";
      return base + this.user.avatar;
    }
  },
  onLoad() {
    if (!common_auth.isLoggedIn()) {
      common_vendor.index.navigateTo({
        url: "/pages/auth/login?redirect=" + encodeURIComponent("/pages/profile/index")
      });
      return;
    }
    this.fetchUser();
  },
  onShow() {
    if (common_auth.isLoggedIn()) {
      this.fetchUser();
    }
  },
  methods: {
    async fetchUser() {
      try {
        const data = await common_request.request.get("/user/current", {}, { showDefaultMsg: false });
        this.user = data;
      } catch (e) {
        console.error("获取用户信息失败", e);
      }
    },
    goProfileInfo() {
      common_vendor.index.navigateTo({
        url: "/pages/profile/info"
      });
    },
    goLostPublish() {
      common_vendor.index.navigateTo({
        url: "/pages/lost/publish"
      });
    },
    goFoundPublish() {
      common_vendor.index.navigateTo({
        url: "/pages/found/publish"
      });
    },
    goMyPublish() {
      common_vendor.index.navigateTo({
        url: "/pages/profile/my-publish"
      });
    },
    goMyClaims() {
      common_vendor.index.navigateTo({
        url: "/pages/claim/index"
      });
    },
    goAudit() {
      common_vendor.index.navigateTo({
        url: "/pages/claim/audit"
      });
    },
    logout() {
      const that = this;
      common_vendor.index.showModal({
        title: "提示",
        content: "确定退出登录吗？",
        success: (res) => {
          if (!res.confirm)
            return;
          common_auth.clearUserSession();
          that.user = null;
          common_vendor.index.reLaunch({
            url: "/pages/index/index"
          });
        }
      });
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: $data.user
  }, $data.user ? common_vendor.e({
    b: $options.avatarUrl
  }, $options.avatarUrl ? {
    c: $options.avatarUrl
  } : {
    d: common_vendor.t(($data.user.name || $data.user.username || "").charAt(0) || "U")
  }, {
    e: common_vendor.t($data.user.name || $data.user.username),
    f: common_vendor.t($data.user.phone || "未填写手机号"),
    g: common_vendor.t($options.roleText)
  }) : {}, {
    h: common_vendor.o((...args) => $options.goProfileInfo && $options.goProfileInfo(...args)),
    i: common_vendor.o((...args) => $options.goMyPublish && $options.goMyPublish(...args)),
    j: common_vendor.o((...args) => $options.goLostPublish && $options.goLostPublish(...args)),
    k: common_vendor.o((...args) => $options.goFoundPublish && $options.goFoundPublish(...args)),
    l: common_vendor.o((...args) => $options.goMyClaims && $options.goMyClaims(...args)),
    m: common_vendor.o((...args) => $options.goAudit && $options.goAudit(...args)),
    n: $data.user
  }, $data.user ? {
    o: common_vendor.o((...args) => $options.logout && $options.logout(...args))
  } : {});
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-201c0da5"]]);
wx.createPage(MiniProgramPage);
