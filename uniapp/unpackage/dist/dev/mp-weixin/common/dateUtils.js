"use strict";
function formatDateTime(dateTime) {
  if (!dateTime)
    return "";
  try {
    let date;
    if (typeof dateTime === "string") {
      const normalized = dateTime.replace(/-/g, "/").replace("T", " ");
      date = new Date(normalized);
    } else if (typeof dateTime === "number") {
      date = new Date(dateTime);
    } else if (dateTime instanceof Date) {
      date = dateTime;
    } else {
      date = new Date(String(dateTime));
    }
    if (isNaN(date.getTime())) {
      console.warn("Invalid date:", dateTime);
      return "";
    }
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");
    const seconds = String(date.getSeconds()).padStart(2, "0");
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
  } catch (e) {
    console.error("formatDateTime error:", e, dateTime);
    return "";
  }
}
function formatDate(dateTime) {
  if (!dateTime)
    return "";
  try {
    let date;
    if (typeof dateTime === "string") {
      const normalized = dateTime.replace(/-/g, "/").replace("T", " ");
      date = new Date(normalized);
    } else if (typeof dateTime === "number") {
      date = new Date(dateTime);
    } else if (dateTime instanceof Date) {
      date = dateTime;
    } else {
      date = new Date(String(dateTime));
    }
    if (isNaN(date.getTime())) {
      console.warn("Invalid date:", dateTime);
      return "";
    }
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  } catch (e) {
    console.error("formatDate error:", e, dateTime);
    return "";
  }
}
function formatRelativeTime(dateTime) {
  if (!dateTime)
    return "";
  try {
    let date;
    if (typeof dateTime === "string") {
      const normalized = dateTime.replace(/-/g, "/").replace("T", " ");
      date = new Date(normalized);
    } else if (typeof dateTime === "number") {
      date = new Date(dateTime);
    } else if (dateTime instanceof Date) {
      date = dateTime;
    } else {
      date = new Date(String(dateTime));
    }
    if (isNaN(date.getTime())) {
      return "";
    }
    const now = /* @__PURE__ */ new Date();
    const diff = now.getTime() - date.getTime();
    const seconds = Math.floor(diff / 1e3);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);
    if (seconds < 60) {
      return "刚刚";
    } else if (minutes < 60) {
      return `${minutes}分钟前`;
    } else if (hours < 24) {
      return `${hours}小时前`;
    } else if (days < 7) {
      return `${days}天前`;
    } else {
      return formatDate(date);
    }
  } catch (e) {
    console.error("formatRelativeTime error:", e, dateTime);
    return "";
  }
}
exports.formatDate = formatDate;
exports.formatDateTime = formatDateTime;
exports.formatRelativeTime = formatRelativeTime;
