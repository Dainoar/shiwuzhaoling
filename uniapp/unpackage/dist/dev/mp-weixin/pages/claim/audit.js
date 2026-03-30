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
      statusFilter: null,
      statusOptions: [
        { label: "全部状态", value: null },
        { label: "待审核", value: 0 },
        { label: "已通过", value: 1 },
        { label: "已拒绝", value: 2 }
      ],
      statusIndex: 0,
      detailVisible: false,
      currentItem: null,
      showAuditPanel: false,
      auditRemark: "",
      auditStatus: 1,
      auditId: null
    };
  },
  computed: {
    hasMore() {
      return this.items.length < this.total;
    },
    currentStatusLabel() {
      return this.statusOptions[this.statusIndex].label;
    }
  },
  onLoad() {
    if (!common_auth.isLoggedIn()) {
      common_vendor.index.navigateTo({
        url: "/pages/auth/login?redirect=" + encodeURIComponent("/pages/claim/audit")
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
        const params = {
          currentPage: this.page,
          size: this.size
        };
        if (this.statusFilter !== null && this.statusFilter !== void 0 && this.statusFilter !== "") {
          params.status = this.statusFilter;
        }
        await common_request.request.get("/claim/audit", params, {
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
        });
      } catch (e) {
        console.error("获取待审核列表失败", e);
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
    statusText(status) {
      if (status === 0)
        return "待审核";
      if (status === 1)
        return "已通过";
      if (status === 2)
        return "已拒绝";
      if (status === 3)
        return "已取消";
      return "未知";
    },
    statusClass(status) {
      if (status === 0)
        return "status-pending";
      if (status === 1)
        return "status-success";
      if (status === 2)
        return "status-danger";
      return "";
    },
    itemTypeText(type) {
      if (type === 0)
        return "招领";
      if (type === 1)
        return "失物";
      return "其它";
    },
    itemTypeClass(type) {
      if (type === 0)
        return "type-found";
      if (type === 1)
        return "type-lost";
      return "";
    },
    openAuditPanel(id, status) {
      this.auditId = id;
      this.auditStatus = status;
      this.auditRemark = "";
      this.showAuditPanel = true;
    },
    closeAuditPanel() {
      this.showAuditPanel = false;
      this.auditRemark = "";
      this.auditId = null;
    },
    async submitAudit() {
      const remark = (this.auditRemark || "").trim();
      const actionText = this.auditStatus === 1 ? "通过" : "拒绝";
      if (!remark) {
        common_vendor.index.showToast({ title: `请填写${actionText}原因`, icon: "none" });
        return;
      }
      try {
        await common_request.request.put("/claim/audit", {
          id: this.auditId,
          status: this.auditStatus,
          auditRemark: remark
        });
        common_vendor.index.showToast({ title: `${actionText}成功`, icon: "success" });
        this.showAuditPanel = false;
        this.auditRemark = "";
        this.auditId = null;
        this.page = 1;
        this.items = [];
        this.fetchList();
      } catch (e) {
        console.error("审核失败", e);
      }
    },
    openDetail(item) {
      this.currentItem = item;
      this.detailVisible = true;
    },
    closeDetail() {
      this.detailVisible = false;
      this.currentItem = null;
    },
    onTabClick(index) {
      this.statusIndex = index;
      this.statusFilter = this.statusOptions[index].value;
      this.page = 1;
      this.items = [];
      this.fetchList();
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  var _a, _b, _c, _d, _e, _f, _g, _h, _i, _j;
  return common_vendor.e({
    a: common_vendor.f($data.statusOptions, (opt, idx, i0) => {
      return {
        a: common_vendor.t(opt.label),
        b: opt.value === null ? "all" : opt.value,
        c: $data.statusIndex === idx ? 1 : "",
        d: common_vendor.o(($event) => $options.onTabClick(idx), opt.value === null ? "all" : opt.value)
      };
    }),
    b: $data.loading && $data.items.length === 0
  }, $data.loading && $data.items.length === 0 ? {} : !$data.loading && $data.items.length === 0 ? {} : {}, {
    c: !$data.loading && $data.items.length === 0,
    d: common_vendor.f($data.items, (item, k0, i0) => {
      return common_vendor.e({
        a: common_vendor.t(item.itemTitle),
        b: common_vendor.t($options.statusText(item.status)),
        c: common_vendor.n($options.statusClass(item.status)),
        d: common_vendor.t($options.itemTypeText(item.itemType)),
        e: common_vendor.n($options.itemTypeClass(item.itemType)),
        f: common_vendor.t($options.formatDateTime(item.createTime)),
        g: common_vendor.t(item.name || item.username || "未知"),
        h: item.description
      }, item.description ? {
        i: common_vendor.t(item.description)
      } : {}, {
        j: item.status === 0
      }, item.status === 0 ? {
        k: common_vendor.o(($event) => $options.openAuditPanel(item.id, 1), item.id)
      } : {}, {
        l: item.status === 0
      }, item.status === 0 ? {
        m: common_vendor.o(($event) => $options.openAuditPanel(item.id, 2), item.id)
      } : {}, {
        n: item.status !== 0
      }, item.status !== 0 ? {} : {}, {
        o: item.id,
        p: common_vendor.o(($event) => $options.openDetail(item), item.id)
      });
    }),
    e: $options.hasMore && !$data.loading
  }, $options.hasMore && !$data.loading ? {} : {}, {
    f: !$options.hasMore && $data.items.length > 0
  }, !$options.hasMore && $data.items.length > 0 ? {} : {}, {
    g: common_vendor.o((...args) => $options.loadMore && $options.loadMore(...args)),
    h: $data.detailVisible
  }, $data.detailVisible ? common_vendor.e({
    i: common_vendor.t((_a = $data.currentItem) == null ? void 0 : _a.itemTitle),
    j: common_vendor.t($options.itemTypeText((_b = $data.currentItem) == null ? void 0 : _b.itemType)),
    k: common_vendor.n($options.itemTypeClass((_c = $data.currentItem) == null ? void 0 : _c.itemType)),
    l: common_vendor.t($options.statusText((_d = $data.currentItem) == null ? void 0 : _d.status)),
    m: common_vendor.n($options.statusClass((_e = $data.currentItem) == null ? void 0 : _e.status)),
    n: $data.currentItem
  }, $data.currentItem ? {
    o: common_vendor.t($data.currentItem.id)
  } : {}, {
    p: $data.currentItem
  }, $data.currentItem ? {
    q: common_vendor.t($data.currentItem.itemId)
  } : {}, {
    r: common_vendor.t(((_f = $data.currentItem) == null ? void 0 : _f.name) || ((_g = $data.currentItem) == null ? void 0 : _g.username) || "未知"),
    s: common_vendor.t(((_h = $data.currentItem) == null ? void 0 : _h.username) || "未知"),
    t: common_vendor.t(((_i = $data.currentItem) == null ? void 0 : _i.description) || "无"),
    v: common_vendor.t($options.formatDateTime((_j = $data.currentItem) == null ? void 0 : _j.createTime)),
    w: $data.currentItem && $data.currentItem.updateTime
  }, $data.currentItem && $data.currentItem.updateTime ? {
    x: common_vendor.t($options.formatDateTime($data.currentItem.updateTime))
  } : {}, {
    y: $data.currentItem && $data.currentItem.status !== 0
  }, $data.currentItem && $data.currentItem.status !== 0 ? common_vendor.e({
    z: common_vendor.t($options.statusText($data.currentItem.status)),
    A: common_vendor.t($data.currentItem.auditName || $data.currentItem.auditUsername || "我"),
    B: $data.currentItem && $data.currentItem.auditUsername
  }, $data.currentItem && $data.currentItem.auditUsername ? {
    C: common_vendor.t($data.currentItem.auditUsername)
  } : {}, {
    D: $data.currentItem && $data.currentItem.auditTime
  }, $data.currentItem && $data.currentItem.auditTime ? {
    E: common_vendor.t($options.formatDateTime($data.currentItem.auditTime))
  } : {}, {
    F: $data.currentItem && $data.currentItem.auditRemark
  }, $data.currentItem && $data.currentItem.auditRemark ? {
    G: common_vendor.t($data.currentItem.auditRemark)
  } : {}) : {}, {
    H: common_vendor.o((...args) => $options.closeDetail && $options.closeDetail(...args)),
    I: common_vendor.o(() => {
    }),
    J: common_vendor.o((...args) => $options.closeDetail && $options.closeDetail(...args))
  }) : {}, {
    K: $data.showAuditPanel
  }, $data.showAuditPanel ? {
    L: common_vendor.t($data.auditStatus === 1 ? "通过申请" : "拒绝申请"),
    M: $data.auditRemark,
    N: common_vendor.o(($event) => $data.auditRemark = $event.detail.value),
    O: common_vendor.o((...args) => $options.closeAuditPanel && $options.closeAuditPanel(...args)),
    P: common_vendor.t($data.auditStatus === 1 ? "通过" : "拒绝"),
    Q: common_vendor.o((...args) => $options.submitAudit && $options.submitAudit(...args)),
    R: common_vendor.o(() => {
    }),
    S: common_vendor.o((...args) => $options.closeAuditPanel && $options.closeAuditPanel(...args))
  } : {});
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-073f12a0"]]);
wx.createPage(MiniProgramPage);
