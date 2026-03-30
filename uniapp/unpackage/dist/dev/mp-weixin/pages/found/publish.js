"use strict";
const common_vendor = require("../../common/vendor.js");
const common_request = require("../../common/request.js");
const common_auth = require("../../common/auth.js");
const common_imageUtils = require("../../common/imageUtils.js");
const _sfc_main = {
  data() {
    return {
      isEdit: false,
      itemId: null,
      originalItem: null,
      form: {
        title: "",
        categoryId: "",
        foundPlace: "",
        foundTime: "",
        description: "",
        images: "",
        contactName: "",
        contactPhone: ""
      },
      foundDate: "",
      foundTime: "",
      categoryList: [],
      categoryLabel: "",
      imageList: [],
      // { url, path }
      submitting: false
    };
  },
  onLoad(options) {
    if (!common_auth.isLoggedIn()) {
      common_vendor.index.navigateTo({
        url: "/pages/auth/login?redirect=" + encodeURIComponent("/pages/found/publish")
      });
      return;
    }
    if (options && options.id) {
      this.isEdit = true;
      this.itemId = options.id;
    }
    this.initContact();
    this.fetchCategories().then(() => {
      if (this.isEdit && this.itemId) {
        this.loadDetail();
      }
    });
  },
  methods: {
    initContact() {
      const user = common_auth.getUserInfo();
      if (user) {
        this.form.contactName = user.name || user.username || "";
        this.form.contactPhone = user.phone || "";
      }
    },
    async fetchCategories() {
      try {
        await common_request.request.get(
          "/category/list",
          {},
          {
            showDefaultMsg: false,
            onSuccess: (data) => {
              this.categoryList = data || [];
              if (this.isEdit && this.originalItem && this.originalItem.categoryId) {
                const found = this.categoryList.find(
                  (c) => c.id === this.originalItem.categoryId
                );
                if (found) {
                  this.categoryLabel = found.name;
                }
              }
            }
          }
        );
      } catch (e) {
        console.error("获取分类失败", e);
      }
    },
    async loadDetail() {
      try {
        const data = await common_request.request.get(
          `/found-item/${this.itemId}`,
          {},
          { showDefaultMsg: false }
        );
        if (!data)
          return;
        this.originalItem = data;
        this.form.title = data.title || "";
        this.form.categoryId = data.categoryId || "";
        this.form.foundPlace = data.foundPlace || "";
        this.form.description = data.description || "";
        this.form.contactName = data.contactName || this.form.contactName;
        this.form.contactPhone = data.contactPhone || this.form.contactPhone;
        if (data.foundTime) {
          const str = String(data.foundTime).replace("T", " ");
          const parts = str.split(" ");
          this.foundDate = parts[0] || "";
          const timePart = (parts[1] || "").slice(0, 5);
          this.foundTime = timePart;
        }
        const images = (data.images || "").split(",").filter(Boolean).map((p) => ({
          url: common_imageUtils.getImageUrl(p),
          path: p
        }));
        this.imageList = images;
        if (this.categoryList && this.categoryList.length && data.categoryId) {
          const found = this.categoryList.find((c) => c.id === data.categoryId);
          if (found) {
            this.categoryLabel = found.name;
          }
        } else if (data.categoryName) {
          this.categoryLabel = data.categoryName;
        }
      } catch (e) {
        console.error("加载招领详情失败", e);
      }
    },
    onCategoryChange(e) {
      const idx = Number(e.detail.value || 0);
      const item = this.categoryList[idx];
      if (item) {
        this.form.categoryId = item.id;
        this.categoryLabel = item.name;
      }
    },
    onDateChange(e) {
      this.foundDate = e.detail.value;
    },
    onTimeChange(e) {
      this.foundTime = e.detail.value;
    },
    chooseImage() {
      const remain = 5 - this.imageList.length;
      if (remain <= 0)
        return;
      common_vendor.index.chooseImage({
        count: remain,
        sizeType: ["compressed"],
        success: (res) => {
          (res.tempFiles || []).forEach((file, index) => {
            if (file.size / 1024 / 1024 > 2) {
              common_vendor.index.showToast({ title: "图片不能超过2MB", icon: "none" });
              return;
            }
            const path = res.tempFilePaths[index];
            this.uploadImageFile(path);
          });
        }
      });
    },
    uploadImageFile(filePath) {
      common_imageUtils.uploadImage(
        filePath,
        (serverPath) => {
          this.imageList.push({
            url: common_imageUtils.getImageUrl(serverPath),
            path: serverPath
          });
        },
        (error) => {
          console.error("上传失败", error);
        }
      );
    },
    removeImage(index) {
      this.imageList.splice(index, 1);
    },
    previewImage(index) {
      const urls = this.imageList.map((i) => i.url);
      common_vendor.index.previewImage({
        current: urls[index],
        urls
      });
    },
    validate() {
      if (!this.form.title) {
        common_vendor.index.showToast({ title: "请输入物品标题", icon: "none" });
        return false;
      }
      if (!this.form.categoryId) {
        common_vendor.index.showToast({ title: "请选择分类", icon: "none" });
        return false;
      }
      if (!this.form.foundPlace) {
        common_vendor.index.showToast({ title: "请输入拾取地点", icon: "none" });
        return false;
      }
      if (!this.foundDate || !this.foundTime) {
        common_vendor.index.showToast({ title: "请选择拾取日期和时间", icon: "none" });
        return false;
      }
      if (!this.form.description || this.form.description.length < 10) {
        common_vendor.index.showToast({ title: "请至少填写10个字的描述", icon: "none" });
        return false;
      }
      if (!this.form.contactName) {
        common_vendor.index.showToast({ title: "请输入联系人", icon: "none" });
        return false;
      }
      if (!this.form.contactPhone) {
        common_vendor.index.showToast({ title: "请输入联系电话", icon: "none" });
        return false;
      }
      return true;
    },
    async submit() {
      if (this.submitting)
        return;
      if (!this.validate())
        return;
      this.submitting = true;
      try {
        const user = common_auth.getUserInfo();
        const images = this.imageList.map((i) => i.path).join(",");
        const foundTimeStr = `${this.foundDate} ${this.foundTime}:00`;
        const payload = {
          title: this.form.title,
          categoryId: this.form.categoryId,
          foundPlace: this.form.foundPlace,
          foundTime: foundTimeStr,
          description: this.form.description,
          images,
          contactName: this.form.contactName,
          contactPhone: this.form.contactPhone,
          userId: user && user.id
        };
        if (this.isEdit && this.itemId) {
          payload.id = this.itemId;
          payload.status = this.originalItem && typeof this.originalItem.status === "number" ? this.originalItem.status : 0;
          await common_request.request.put("/found-item", payload, {
            successMsg: "保存成功"
          });
          common_vendor.index.showToast({ title: "已保存修改", icon: "success" });
          setTimeout(() => {
            common_vendor.index.navigateBack({ delta: 1 });
          }, 500);
        } else {
          payload.status = 0;
          await common_request.request.post("/found-item", payload);
          common_vendor.index.showModal({
            title: "发布成功",
            content: "招领信息已发布，是否返回列表？",
            confirmText: "返回列表",
            cancelText: "继续发布",
            success: (res) => {
              if (res.confirm) {
                common_vendor.index.navigateBack({ delta: 1 });
              } else {
                this.reset();
              }
            }
          });
        }
      } catch (e) {
        console.error(this.isEdit ? "保存招领信息失败" : "发布招领信息失败", e);
      } finally {
        this.submitting = false;
      }
    },
    reset() {
      this.form.title = "";
      this.form.categoryId = "";
      this.form.foundPlace = "";
      this.form.description = "";
      this.foundDate = "";
      this.foundTime = "";
      this.imageList = [];
      this.categoryLabel = "";
      this.initContact();
    }
  }
};
function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
  return common_vendor.e({
    a: common_vendor.t($data.isEdit ? "编辑招领信息" : "发布招领信息"),
    b: common_vendor.t($data.isEdit ? "修改已发布的招领信息" : "请描述拾到地点和物品特征，方便失主认领"),
    c: $data.form.title,
    d: common_vendor.o(($event) => $data.form.title = $event.detail.value),
    e: common_vendor.t($data.categoryLabel || "请选择物品分类"),
    f: $data.categoryList,
    g: common_vendor.o((...args) => $options.onCategoryChange && $options.onCategoryChange(...args)),
    h: $data.form.foundPlace,
    i: common_vendor.o(($event) => $data.form.foundPlace = $event.detail.value),
    j: common_vendor.t($data.foundDate || "选择日期"),
    k: $data.foundDate,
    l: common_vendor.o((...args) => $options.onDateChange && $options.onDateChange(...args)),
    m: common_vendor.t($data.foundTime || "选择时间"),
    n: $data.foundTime,
    o: common_vendor.o((...args) => $options.onTimeChange && $options.onTimeChange(...args)),
    p: $data.form.description,
    q: common_vendor.o(($event) => $data.form.description = $event.detail.value),
    r: common_vendor.t(($data.form.description || "").length),
    s: common_vendor.f($data.imageList, (img, index, i0) => {
      return {
        a: img.url,
        b: common_vendor.o(($event) => $options.previewImage(index), index),
        c: common_vendor.o(($event) => $options.removeImage(index), index),
        d: index
      };
    }),
    t: $data.imageList.length < 5
  }, $data.imageList.length < 5 ? {
    v: common_vendor.o((...args) => $options.chooseImage && $options.chooseImage(...args))
  } : {}, {
    w: $data.form.contactName,
    x: common_vendor.o(($event) => $data.form.contactName = $event.detail.value),
    y: $data.form.contactPhone,
    z: common_vendor.o(($event) => $data.form.contactPhone = $event.detail.value),
    A: common_vendor.t($data.submitting ? $data.isEdit ? "保存中…" : "发布中…" : $data.isEdit ? "保存修改" : "发布招领信息"),
    B: common_vendor.o((...args) => $options.submit && $options.submit(...args)),
    C: $data.submitting
  });
}
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["render", _sfc_render], ["__scopeId", "data-v-bcde465f"]]);
wx.createPage(MiniProgramPage);
