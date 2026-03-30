"use strict";
const common_vendor = require("../../common/vendor.js");
const common_request = require("../../common/request.js");
const common_auth = require("../../common/auth.js");
const _sfc_main = {
  data() {
    return {
      user: null,
      form: {
        name: "",
        email: "",
        phone: "",
        sex: ""
      },
      sexOptions: [
        { label: "男", value: "男" },
        { label: "女", value: "女" }
      ]
    };
  },
  onLoad() {
    if (!common_auth.isLoggedIn()) {
      common_vendor.index.navigateTo({
        url: "/pages/auth/login?redirect=" + encodeURIComponent("/pages/profile/info")
      });
      return;
    }
    this.fetchUser();
  },
  methods: {
    async fetchUser() {
      try {
        const data = await common_request.request.get("/user/current", {}, { showDefaultMsg: false });
        this.user = data;
        this.form.name = data.name || "";
        this.form.email = data.email || "";
        this.form.phone = data.phone || "";
        this.form.sex = data.sex || "";
      } catch (e) {
        console.error("获取用户信息失败", e);
      }
    },
    onSexChange(e) {
      const idx = Number(e.detail.value || 0);
      this.form.sex = this.sexOptions[idx].value;
    },
    async saveProfile() {
      if (!this.user)
        return;
      try {
        await common_request.request.put(`/user/${this.user.id}`, {
          name: this.form.name,
          email: this.form.email,
          phone: this.form.phone,
          sex: this.form.sex
        }, {
          successMsg: "个人信息已更新"
        });
        common_vendor.index.showToast({ title: "已保存", icon: "success" });
        setTimeout(() => {
          common_vendor.index.navigateBack();
        }, 500);
      } catch (e) {
        console.error("保存个人信息失败", e);
      }
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: $data.user
  }, $data.user ? {
    b: common_vendor.t($data.user.name || $data.user.username),
    c: common_vendor.t($data.user.phone || "未填写手机号")
  } : {}, {
    d: $data.user
  }, $data.user ? {
    e: common_vendor.t($data.user.username),
    f: $data.form.name,
    g: common_vendor.o(($event) => $data.form.name = $event.detail.value),
    h: $data.form.email,
    i: common_vendor.o(($event) => $data.form.email = $event.detail.value),
    j: $data.form.phone,
    k: common_vendor.o(($event) => $data.form.phone = $event.detail.value),
    l: common_vendor.t($data.form.sex || "请选择性别"),
    m: $data.sexOptions,
    n: common_vendor.o((...args) => $options.onSexChange && $options.onSexChange(...args)),
    o: common_vendor.o((...args) => $options.saveProfile && $options.saveProfile(...args))
  } : {});
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-4de73a5f"]]);
wx.createPage(MiniProgramPage);
