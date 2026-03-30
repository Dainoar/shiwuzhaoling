"use strict";
const common_vendor = require("../../common/vendor.js");
const common_request = require("../../common/request.js");
const common_auth = require("../../common/auth.js");
const _sfc_main = {
  data() {
    return {
      items: [],
      loading: false,
      page: 1,
      size: 10,
      total: 0,
      typeFilter: null,
      unreadCount: 0,
      typeOptions: [
        { label: "全部", value: null },
        { label: "系统消息", value: 0 },
        { label: "申请消息", value: 1 },
        { label: "审核消息", value: 2 }
      ],
      typeIndex: 0
    };
  },
  computed: {
    hasMore() {
      return this.items.length < this.total;
    },
    currentTypeLabel() {
      return this.typeOptions[this.typeIndex].label;
    }
  },
  onLoad() {
    if (!common_auth.isLoggedIn()) {
      common_vendor.index.navigateTo({
        url: "/pages/auth/login?redirect=" + encodeURIComponent("/pages/notification/index")
      });
      return;
    }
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
          "/notification/list",
          {
            currentPage: this.page,
            size: this.size,
            type: this.typeFilter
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
              this.unreadCount = this.items.filter((i) => i.isRead === 0).length;
            }
          }
        );
      } catch (e) {
        console.error("获取通知列表失败", e);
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
    formatDateTime(str) {
      if (!str)
        return "";
      const normalized = str.replace(/-/g, "/").replace("T", " ");
      const d = new Date(normalized);
      if (Number.isNaN(d.getTime()))
        return "";
      const y = d.getFullYear();
      const m = (d.getMonth() + 1).toString().padStart(2, "0");
      const day = d.getDate().toString().padStart(2, "0");
      const h = d.getHours().toString().padStart(2, "0");
      const mi = d.getMinutes().toString().padStart(2, "0");
      return `${y}-${m}-${day} ${h}:${mi}`;
    },
    typeText(type) {
      if (type === 0)
        return "系统消息";
      if (type === 1)
        return "申请消息";
      if (type === 2)
        return "审核消息";
      return "其它";
    },
    async markAsRead(id) {
      try {
        await common_request.request.put(`/notification/${id}/read`, {}, { showDefaultMsg: false });
        const item = this.items.find((i) => i.id === id);
        if (item && item.isRead === 0) {
          item.isRead = 1;
          this.unreadCount = Math.max(0, this.unreadCount - 1);
        }
      } catch (e) {
        console.error("标记已读失败", e);
      }
    },
    async markAllAsRead() {
      try {
        await common_request.request.put("/notification/read-all", {}, { showDefaultMsg: false });
        this.items.forEach((i) => {
          i.isRead = 1;
        });
        this.unreadCount = 0;
        common_vendor.index.showToast({ title: "全部已读", icon: "success" });
      } catch (e) {
        console.error("全部标记已读失败", e);
      }
    },
    async deleteOne(id) {
      const that = this;
      common_vendor.index.showModal({
        title: "提示",
        content: "确定删除这条通知吗？",
        success: async (res) => {
          if (!res.confirm)
            return;
          try {
            await common_request.request.delete(`/notification/${id}`, {}, { showDefaultMsg: false });
            const idx = that.items.findIndex((i) => i.id === id);
            if (idx > -1) {
              if (that.items[idx].isRead === 0) {
                that.unreadCount = Math.max(0, that.unreadCount - 1);
              }
              that.items.splice(idx, 1);
              that.total = Math.max(0, that.total - 1);
            }
            common_vendor.index.showToast({ title: "删除成功", icon: "success" });
          } catch (e) {
            console.error("删除通知失败", e);
          }
        }
      });
    },
    onTypeChange(e) {
      const index = Number(e.detail.value || 0);
      this.typeIndex = index;
      this.typeFilter = this.typeOptions[index].value;
      this.page = 1;
      this.items = [];
      this.fetchList();
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: $data.unreadCount === 0,
    b: common_vendor.o((...args) => $options.markAllAsRead && $options.markAllAsRead(...args)),
    c: common_vendor.t($options.currentTypeLabel),
    d: $data.typeOptions,
    e: common_vendor.o((...args) => $options.onTypeChange && $options.onTypeChange(...args)),
    f: $data.loading && $data.items.length === 0
  }, $data.loading && $data.items.length === 0 ? {} : !$data.loading && $data.items.length === 0 ? {} : {}, {
    g: !$data.loading && $data.items.length === 0,
    h: common_vendor.f($data.items, (item, k0, i0) => {
      return common_vendor.e({
        a: common_vendor.t(item.title),
        b: item.isRead === 0
      }, item.isRead === 0 ? {} : {}, {
        c: common_vendor.t(item.content),
        d: common_vendor.t($options.typeText(item.type)),
        e: common_vendor.t($options.formatDateTime(item.createTime)),
        f: item.isRead === 0
      }, item.isRead === 0 ? {
        g: common_vendor.o(($event) => $options.markAsRead(item.id), item.id)
      } : {}, {
        h: common_vendor.o(($event) => $options.deleteOne(item.id), item.id),
        i: item.id,
        j: item.isRead === 0 ? 1 : ""
      });
    }),
    i: $options.hasMore && !$data.loading
  }, $options.hasMore && !$data.loading ? {} : {}, {
    j: !$options.hasMore && $data.items.length > 0
  }, !$options.hasMore && $data.items.length > 0 ? {} : {}, {
    k: common_vendor.o((...args) => $options.loadMore && $options.loadMore(...args))
  });
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-eeec8788"]]);
wx.createPage(MiniProgramPage);
