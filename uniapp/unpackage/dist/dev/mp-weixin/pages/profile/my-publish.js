"use strict";
const common_vendor = require("../../common/vendor.js");
const common_request = require("../../common/request.js");
const common_auth = require("../../common/auth.js");
const BASE_URL = "http://localhost:1235/api";
const _sfc_main = {
  data() {
    return {
      activeTab: "lost",
      userId: null,
      // 失物
      lostItems: [],
      loadingLost: false,
      lostPage: 1,
      lostSize: 10,
      lostTotal: 0,
      // 招领
      foundItems: [],
      loadingFound: false
    };
  },
  computed: {
    hasMoreLost() {
      return this.lostItems.length < this.lostTotal;
    }
  },
  onLoad() {
    if (!common_auth.isLoggedIn()) {
      common_vendor.index.navigateTo({
        url: "/pages/auth/login?redirect=" + encodeURIComponent("/pages/profile/my-publish")
      });
      return;
    }
    const user = common_auth.getUserInfo();
    this.userId = user && user.id;
    this.fetchLost(true);
    this.fetchFound();
  },
  onPullDownRefresh() {
    if (this.activeTab === "lost") {
      this.fetchLost(true).finally(() => {
        common_vendor.index.stopPullDownRefresh();
      });
    } else {
      this.fetchFound().finally(() => {
        common_vendor.index.stopPullDownRefresh();
      });
    }
  },
  methods: {
    switchTab(tab) {
      this.activeTab = tab;
      if (tab === "lost" && !this.lostItems.length) {
        this.fetchLost(true);
      }
      if (tab === "found" && !this.foundItems.length) {
        this.fetchFound();
      }
    },
    async fetchLost(reset = false) {
      if (this.loadingLost || !this.userId)
        return;
      if (reset) {
        this.lostPage = 1;
        this.lostItems = [];
        this.lostTotal = 0;
      }
      this.loadingLost = true;
      try {
        const params = {
          currentPage: this.lostPage,
          size: this.lostSize,
          userId: this.userId
        };
        await common_request.request.get("/lost-item/page", params, {
          showDefaultMsg: false,
          onSuccess: (res) => {
            const records = res.records || [];
            this.lostTotal = res.total || records.length;
            if (this.lostPage === 1) {
              this.lostItems = records;
            } else {
              this.lostItems = this.lostItems.concat(records);
            }
          }
        });
      } catch (e) {
        console.error("获取我发布的失物失败", e);
      } finally {
        this.loadingLost = false;
      }
    },
    loadMoreLost() {
      if (!this.hasMoreLost || this.loadingLost)
        return;
      this.lostPage += 1;
      this.fetchLost();
    },
    async fetchFound() {
      if (this.loadingFound)
        return;
      this.loadingFound = true;
      try {
        await common_request.request.get(
          "/found-item/my",
          {},
          {
            showDefaultMsg: false,
            onSuccess: (data) => {
              this.foundItems = data || [];
            }
          }
        );
      } catch (e) {
        console.error("获取我发布的招领失败", e);
      } finally {
        this.loadingFound = false;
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
      return BASE_URL + first;
    },
    formatDate(str) {
      if (!str)
        return "";
      const normalized = str.replace(/-/g, "/").replace("T", " ");
      const d = new Date(normalized);
      if (Number.isNaN(d.getTime()))
        return "";
      const y = d.getFullYear();
      const m = (d.getMonth() + 1).toString().padStart(2, "0");
      const day = d.getDate().toString().padStart(2, "0");
      return `${y}-${m}-${day}`;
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
    // 只有待认领状态可以编辑，其它状态（已认领、已关闭等）只能查看
    canEdit(item) {
      return item && item.status === 0;
    },
    editLost(id) {
      common_vendor.index.navigateTo({
        url: `/pages/lost/publish?id=${id}`
      });
    },
    editFound(id) {
      common_vendor.index.navigateTo({
        url: `/pages/found/publish?id=${id}`
      });
    },
    viewLostDetail(id) {
      common_vendor.index.navigateTo({
        url: `/pages/lost/detail?id=${id}`
      });
    },
    viewFoundDetail(id) {
      common_vendor.index.navigateTo({
        url: `/pages/found/detail?id=${id}`
      });
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: $data.activeTab === "lost" ? 1 : "",
    b: common_vendor.o(($event) => $options.switchTab("lost")),
    c: $data.activeTab === "found" ? 1 : "",
    d: common_vendor.o(($event) => $options.switchTab("found")),
    e: $data.activeTab === "lost"
  }, $data.activeTab === "lost" ? common_vendor.e({
    f: $data.loadingLost && !$data.lostItems.length
  }, $data.loadingLost && !$data.lostItems.length ? {} : !$data.loadingLost && !$data.lostItems.length ? {} : common_vendor.e({
    h: common_vendor.f($data.lostItems, (item, k0, i0) => {
      return common_vendor.e({
        a: $options.getFirstImage(item.images),
        b: common_vendor.t(item.title),
        c: common_vendor.t($options.statusText(item.status)),
        d: common_vendor.n($options.statusClass(item.status)),
        e: common_vendor.t(item.categoryName || "未分类"),
        f: common_vendor.t($options.formatDate(item.lostTime)),
        g: $options.canEdit(item)
      }, $options.canEdit(item) ? {
        h: common_vendor.o(($event) => $options.editLost(item.id), item.id)
      } : {}, {
        i: common_vendor.o(() => {
        }, item.id),
        j: item.id,
        k: common_vendor.o(($event) => $options.viewLostDetail(item.id), item.id)
      });
    }),
    i: $options.hasMoreLost && !$data.loadingLost
  }, $options.hasMoreLost && !$data.loadingLost ? {} : {}, {
    j: !$options.hasMoreLost && $data.lostItems.length > 0
  }, !$options.hasMoreLost && $data.lostItems.length > 0 ? {} : {}), {
    g: !$data.loadingLost && !$data.lostItems.length,
    k: common_vendor.o((...args) => $options.loadMoreLost && $options.loadMoreLost(...args))
  }) : common_vendor.e({
    l: $data.loadingFound && !$data.foundItems.length
  }, $data.loadingFound && !$data.foundItems.length ? {} : !$data.loadingFound && !$data.foundItems.length ? {} : {
    n: common_vendor.f($data.foundItems, (item, k0, i0) => {
      return common_vendor.e({
        a: $options.getFirstImage(item.images),
        b: common_vendor.t(item.title),
        c: common_vendor.t($options.statusText(item.status)),
        d: common_vendor.n($options.statusClass(item.status)),
        e: common_vendor.t(item.categoryName || "未分类"),
        f: common_vendor.t($options.formatDate(item.foundTime)),
        g: $options.canEdit(item)
      }, $options.canEdit(item) ? {
        h: common_vendor.o(($event) => $options.editFound(item.id), item.id)
      } : {}, {
        i: common_vendor.o(() => {
        }, item.id),
        j: item.id,
        k: common_vendor.o(($event) => $options.viewFoundDetail(item.id), item.id)
      });
    })
  }, {
    m: !$data.loadingFound && !$data.foundItems.length
  }));
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-95d3e859"]]);
wx.createPage(MiniProgramPage);
