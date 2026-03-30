"use strict";
const common_vendor = require("../../common/vendor.js");
const common_request = require("../../common/request.js");
const common_auth = require("../../common/auth.js");
const _sfc_main = {
  data() {
    return {
      form: {
        username: "",
        password: ""
      },
      loading: false,
      redirect: ""
    };
  },
  onLoad(options) {
    this.redirect = options && options.redirect ? decodeURIComponent(options.redirect) : "";
    if (common_auth.isLoggedIn()) {
      this.goAfterLogin();
    }
  },
  methods: {
    async handleLogin() {
      if (!this.form.username || !this.form.password) {
        common_vendor.index.showToast({ title: "请输入用户名和密码", icon: "none" });
        return;
      }
      this.loading = true;
      try {
        const data = await common_request.request.post("/user/login", this.form, {
          successMsg: "登录成功"
        });
        common_auth.setUserSession(data);
        this.goAfterLogin();
      } catch (e) {
        console.error("登录失败", e);
      } finally {
        this.loading = false;
      }
    },
    goAfterLogin() {
      if (this.redirect) {
        const tabPages = [
          "/pages/index/index",
          "/pages/lost/index",
          "/pages/found/index",
          "/pages/profile/index"
        ];
        const path = this.redirect.split("?")[0];
        if (tabPages.includes(path)) {
          common_vendor.index.switchTab({ url: path });
        } else {
          common_vendor.index.redirectTo({ url: this.redirect });
        }
      } else {
        common_vendor.index.switchTab({ url: "/pages/index/index" });
      }
    },
    goRegister() {
      common_vendor.index.navigateTo({
        url: "/pages/auth/register"
      });
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return {
    a: $data.form.username,
    b: common_vendor.o(($event) => $data.form.username = $event.detail.value),
    c: $data.form.password,
    d: common_vendor.o(($event) => $data.form.password = $event.detail.value),
    e: $data.loading,
    f: common_vendor.o((...args) => $options.handleLogin && $options.handleLogin(...args)),
    g: common_vendor.o((...args) => $options.goRegister && $options.goRegister(...args))
  };
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-2cc9f8c3"]]);
wx.createPage(MiniProgramPage);
