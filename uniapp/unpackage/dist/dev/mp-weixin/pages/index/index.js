"use strict";
const common_vendor = require("../../common/vendor.js");
const common_request = require("../../common/request.js");
const common_auth = require("../../common/auth.js");
const common_dateUtils = require("../../common/dateUtils.js");
const _sfc_main = {
  data() {
    return {
      loading: false,
      recentItems: [],
      statistics: {
        totalItems: 0,
        totalClaimed: 0,
        totalPending: 0,
        totalUsers: 0
      }
    };
  },
  computed: {
    loggedIn() {
      return common_auth.isLoggedIn();
    }
  },
  onLoad() {
    this.loadAll();
  },
  // 每次切回首页 Tab 时刷新一次数据
  onShow() {
    this.loadAll();
  },
  onPullDownRefresh() {
    this.loadAll().finally(() => {
      common_vendor.index.stopPullDownRefresh();
    });
  },
  methods: {
    async loadAll() {
      this.fetchStatistics();
      await this.fetchRecentItems();
    },
    async fetchRecentItems() {
      this.loading = true;
      try {
        await common_request.request.get(
          "/lost-item/page",
          {
            currentPage: 1,
            size: 8,
            status: 0
          },
          {
            showDefaultMsg: false,
            onSuccess: (res) => {
              this.recentItems = res.records || [];
            }
          }
        );
      } catch (e) {
        console.error("获取最新失物失败", e);
      } finally {
        this.loading = false;
      }
    },
    async fetchStatistics() {
      try {
        await common_request.request.get(
          "/lost-item/statistics",
          {},
          {
            showDefaultMsg: false,
            onSuccess: (res) => {
              this.statistics = res || this.statistics;
            }
          }
        );
      } catch (e) {
        console.error("获取统计失败", e);
      }
    },
    getFirstImage(images) {
      if (!images)
        return "/static/logo.png";
      const list = images.split(",").filter(Boolean);
      if (!list.length)
        return "/static/logo.png";
      const first = list[0];
      if (first.startsWith("http"))
        return first;
      const base = "http://localhost:1235/api";
      return base + first;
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
    viewDetail(item) {
      common_vendor.index.navigateTo({
        url: `/pages/lost/detail?id=${item.id}`
      });
    },
    goLostList() {
      common_vendor.index.switchTab({
        url: "/pages/lost/index"
      });
    },
    goMyClaims() {
      common_vendor.index.navigateTo({
        url: "/pages/claim/index"
      });
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: common_vendor.o((...args) => $options.goLostList && $options.goLostList(...args)),
    b: $options.loggedIn
  }, $options.loggedIn ? {
    c: common_vendor.o((...args) => $options.goMyClaims && $options.goMyClaims(...args))
  } : {}, {
    d: common_vendor.t($data.statistics.totalItems || 0),
    e: common_vendor.t($data.statistics.totalClaimed || 0),
    f: common_vendor.t($data.statistics.totalPending || 0),
    g: common_vendor.t($data.statistics.totalUsers || 0),
    h: common_vendor.o((...args) => $options.goLostList && $options.goLostList(...args)),
    i: $data.loading
  }, $data.loading ? {} : !$data.recentItems.length ? {} : {
    k: common_vendor.f($data.recentItems, (item, k0, i0) => {
      return {
        a: $options.getFirstImage(item.images),
        b: common_vendor.t(item.title),
        c: common_vendor.t($options.statusText(item.status)),
        d: common_vendor.n($options.statusClass(item.status)),
        e: common_vendor.t(item.categoryName || "未分类"),
        f: common_vendor.t($options.formatDate(item.createTime)),
        g: item.id,
        h: common_vendor.o(($event) => $options.viewDetail(item), item.id)
      };
    })
  }, {
    j: !$data.recentItems.length
  });
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-1cf27b2a"]]);
wx.createPage(MiniProgramPage);
