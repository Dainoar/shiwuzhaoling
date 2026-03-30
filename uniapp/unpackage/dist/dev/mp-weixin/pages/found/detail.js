"use strict";
const common_vendor = require("../../common/vendor.js");
const common_request = require("../../common/request.js");
const common_auth = require("../../common/auth.js");
const common_imageUtils = require("../../common/imageUtils.js");
const common_dateUtils = require("../../common/dateUtils.js");
const _sfc_main = {
  data() {
    return {
      id: "",
      item: null,
      loading: false,
      showClaimPanel: false,
      claimReason: ""
    };
  },
  computed: {
    categoryLabel() {
      if (!this.item)
        return "";
      if (this.item.categoryName)
        return this.item.categoryName;
      const code = this.item.categoryId || this.item.category;
      switch (code) {
        case 1:
          return "证件类";
        case 2:
          return "电子产品";
        case 3:
          return "生活用品";
        default:
          return "未分类";
      }
    }
  },
  onLoad(options) {
    this.id = options && options.id ? options.id : "";
    if (!this.id) {
      common_vendor.index.showToast({ title: "缺少参数", icon: "none" });
      return;
    }
    this.fetchDetail();
  },
  methods: {
    async fetchDetail() {
      this.loading = true;
      try {
        const data = await common_request.request.get(`/found-item/${this.id}`, {}, { showDefaultMsg: false });
        this.item = data;
      } catch (e) {
        console.error("获取详情失败", e);
      } finally {
        this.loading = false;
      }
    },
    getFirstImage(images) {
      return common_imageUtils.getFirstImage(images);
    },
    formatDate(dateTime) {
      return common_dateUtils.formatDate(dateTime);
    },
    statusText(status) {
      if (status === 0)
        return "待认领";
      if (status === 1)
        return "已认领";
      if (status === 2)
        return "已关闭";
      return "未知";
    },
    statusClass(status) {
      if (status === 0)
        return "status-pending";
      if (status === 1)
        return "status-success";
      if (status === 2)
        return "status-closed";
      return "";
    },
    openClaimPanel() {
      if (!common_auth.isLoggedIn()) {
        common_vendor.index.navigateTo({
          url: "/pages/auth/login?redirect=" + encodeURIComponent(`/pages/found/detail?id=${this.id}`)
        });
        return;
      }
      this.showClaimPanel = true;
    },
    closeClaimPanel() {
      this.showClaimPanel = false;
    },
    async submitClaim() {
      const reason = (this.claimReason || "").trim();
      if (!reason) {
        common_vendor.index.showToast({ title: "请先填写申领原因", icon: "none" });
        return;
      }
      try {
        await common_request.request.post("/claim", {
          itemId: Number(this.id),
          itemType: 0,
          description: reason
        });
        common_vendor.index.showToast({ title: "申请已提交", icon: "success" });
        this.showClaimPanel = false;
        this.claimReason = "";
        setTimeout(() => {
          common_vendor.index.switchTab({
            url: "/pages/found/index"
          });
        }, 400);
      } catch (e) {
        console.error("申请认领失败", e);
      }
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: $data.item
  }, $data.item ? common_vendor.e({
    b: $options.getFirstImage($data.item.images),
    c: common_vendor.t($data.item.title),
    d: common_vendor.t($options.statusText($data.item.status)),
    e: common_vendor.n($options.statusClass($data.item.status)),
    f: common_vendor.t($options.categoryLabel),
    g: common_vendor.t($data.item.foundPlace || "未知"),
    h: common_vendor.t($options.formatDate($data.item.foundTime)),
    i: common_vendor.t($options.formatDate($data.item.createTime)),
    j: common_vendor.t($data.item.description || "暂无描述"),
    k: $data.item.status === 0
  }, $data.item.status === 0 ? {
    l: common_vendor.o((...args) => $options.openClaimPanel && $options.openClaimPanel(...args))
  } : {}, {
    m: $data.showClaimPanel
  }, $data.showClaimPanel ? {
    n: $data.claimReason,
    o: common_vendor.o(($event) => $data.claimReason = $event.detail.value),
    p: common_vendor.o((...args) => $options.closeClaimPanel && $options.closeClaimPanel(...args)),
    q: common_vendor.o((...args) => $options.submitClaim && $options.submitClaim(...args)),
    r: common_vendor.o(() => {
    }),
    s: common_vendor.o((...args) => $options.closeClaimPanel && $options.closeClaimPanel(...args))
  } : {}) : {});
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-f9e8ca15"]]);
wx.createPage(MiniProgramPage);
