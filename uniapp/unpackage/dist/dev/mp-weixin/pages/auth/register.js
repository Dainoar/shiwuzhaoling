"use strict";
const common_vendor = require("../../common/vendor.js");
const common_request = require("../../common/request.js");
const _sfc_main = {
  data() {
    return {
      form: {
        username: "",
        email: "",
        password: ""
      },
      loading: false
    };
  },
  methods: {
    async handleRegister() {
      if (!this.form.username || !this.form.email || !this.form.password) {
        common_vendor.index.showToast({ title: "请填写完整信息", icon: "none" });
        return;
      }
      if (this.form.password.length < 6) {
        common_vendor.index.showToast({ title: "密码至少 6 位", icon: "none" });
        return;
      }
      this.loading = true;
      try {
        await common_request.request.post("/user/add", this.form, {
          successMsg: "注册成功"
        });
        common_vendor.index.showToast({ title: "注册成功，请登录", icon: "success" });
        setTimeout(() => {
          this.goLogin();
        }, 800);
      } catch (e) {
        console.error("注册失败", e);
      } finally {
        this.loading = false;
      }
    },
    goLogin() {
      common_vendor.index.redirectTo({
        url: "/pages/auth/login"
      });
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return {
    a: $data.form.username,
    b: common_vendor.o(($event) => $data.form.username = $event.detail.value),
    c: $data.form.email,
    d: common_vendor.o(($event) => $data.form.email = $event.detail.value),
    e: $data.form.password,
    f: common_vendor.o(($event) => $data.form.password = $event.detail.value),
    g: $data.loading,
    h: common_vendor.o((...args) => $options.handleRegister && $options.handleRegister(...args)),
    i: common_vendor.o((...args) => $options.goLogin && $options.goLogin(...args))
  };
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-4bb68961"]]);
wx.createPage(MiniProgramPage);
