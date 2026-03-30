"use strict";
const common_vendor = require("../../common/vendor.js");
const common_request = require("../../common/request.js");
const common_auth = require("../../common/auth.js");
const common_imageUtils = require("../../common/imageUtils.js");
const common_dateUtils = require("../../common/dateUtils.js");
const _sfc_main = {
  data() {
    return {
      search: {
        title: ""
      },
      items: [],
      loading: false,
      page: 1,
      size: 10,
      total: 0
    };
  },
  computed: {
    loggedIn() {
      return common_auth.isLoggedIn();
    },
    hasMore() {
      return this.items.length < this.total;
    }
  },
  onLoad() {
    this.fetchList();
  },
  // 从底部 Tab 切换回“招领”时，重新刷新第一页数据
  onShow() {
    this.page = 1;
    this.items = [];
    this.total = 0;
    this.fetchList();
  },
  onPullDownRefresh() {
    this.page = 1;
    this.items = [];
    this.fetchList().finally(() => {
      common_vendor.index.stopPullDownRefresh();
    });
  },
  methods: {
    async fetchList() {
      if (this.loading)
        return;
      this.loading = true;
      try {
        await common_request.request.get(
          "/found-item/page",
          {
            currentPage: this.page,
            size: this.size,
            title: this.search.title || "",
            status: 0
          },
          {
            showDefaultMsg: false,
            onSuccess: (res) => {
              const records = res.records || [];
              this.total = res.total || records.length;
              if (this.page === 1) {
                this.items = records;
              } else {
                this.items = this.items.concat(records);
              }
            }
          }
        );
      } catch (e) {
        console.error("获取招领列表失败", e);
      } finally {
        this.loading = false;
      }
    },
    loadMore() {
      if (!this.hasMore || this.loading)
        return;
      this.page += 1;
      this.fetchList();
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
    goDetail(id) {
      common_vendor.index.navigateTo({
        url: `/pages/found/detail?id=${id}`
      });
    },
    goPublish() {
      common_vendor.index.navigateTo({
        url: "/pages/found/publish"
      });
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: common_vendor.o((...args) => $options.fetchList && $options.fetchList(...args)),
    b: $data.search.title,
    c: common_vendor.o(($event) => $data.search.title = $event.detail.value),
    d: common_vendor.o((...args) => $options.fetchList && $options.fetchList(...args)),
    e: $data.loading && $data.items.length === 0
  }, $data.loading && $data.items.length === 0 ? {} : !$data.loading && $data.items.length === 0 ? {} : {
    g: common_vendor.f($data.items, (item, k0, i0) => {
      return {
        a: $options.getFirstImage(item.images),
        b: common_vendor.t(item.title),
        c: common_vendor.t($options.statusText(item.status)),
        d: common_vendor.n($options.statusClass(item.status)),
        e: common_vendor.t(item.categoryName || "未分类"),
        f: common_vendor.t($options.formatDate(item.foundTime)),
        g: item.id,
        h: common_vendor.o(($event) => $options.goDetail(item.id), item.id)
      };
    })
  }, {
    f: !$data.loading && $data.items.length === 0,
    h: $options.hasMore && !$data.loading
  }, $options.hasMore && !$data.loading ? {} : {}, {
    i: !$options.hasMore && $data.items.length > 0
  }, !$options.hasMore && $data.items.length > 0 ? {} : {}, {
    j: common_vendor.o((...args) => $options.loadMore && $options.loadMore(...args)),
    k: $options.loggedIn
  }, $options.loggedIn ? {
    l: common_vendor.o((...args) => $options.goPublish && $options.goPublish(...args))
  } : {});
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-7ad266a1"]]);
wx.createPage(MiniProgramPage);
