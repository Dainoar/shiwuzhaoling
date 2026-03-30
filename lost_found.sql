/*
 Navicat Premium Data Transfer

 Source Server         : localhost8.0：3306
 Source Server Type    : MySQL
 Source Server Version : 80030 (8.0.30)
 Source Host           : localhost:3306
 Source Schema         : lost_found

 Target Server Type    : MySQL
 Target Server Version : 80030 (8.0.30)
 File Encoding         : 65001

 Date: 10/02/2026 21:43:00
*/

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ----------------------------
-- Table structure for claim_application
-- ----------------------------
DROP TABLE IF EXISTS `claim_application`;
CREATE TABLE `claim_application`  (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '申请ID',
  `item_id` bigint NOT NULL COMMENT '物品ID',
  `item_type` tinyint NOT NULL COMMENT '物品类型(0招领信息,1失物信息)',
  `user_id` bigint NOT NULL COMMENT '申请人ID',
  `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL COMMENT '申请说明',
  `status` int NOT NULL DEFAULT 0 COMMENT '状态(0待审核,1已通过,2已拒绝,3已取消)',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `audit_user_id` bigint NULL DEFAULT NULL COMMENT '审核人ID',
  `audit_time` datetime NULL DEFAULT NULL COMMENT '审核时间',
  `audit_remark` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL COMMENT '审核备注',
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `idx_item`(`item_id` ASC, `item_type` ASC) USING BTREE,
  INDEX `idx_user_id`(`user_id` ASC) USING BTREE,
  INDEX `idx_status`(`status` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 3 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_general_ci COMMENT = '认领申请表' ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Records of claim_application
-- ----------------------------
INSERT INTO `claim_application` VALUES (1, 1, 1, 8, '我的我的我的我的我的我的我的我的我的我的', 2, '2026-02-10 21:38:38', '2026-02-10 21:39:26', 7, '2026-02-10 21:39:26', '信息不对');
INSERT INTO `claim_application` VALUES (2, 2, 0, 8, '我的我的我的我的我的我的我的我的', 1, '2026-02-10 21:38:49', '2026-02-10 21:39:19', 7, '2026-02-10 21:39:19', '好的');

-- ----------------------------
-- Table structure for found_item
-- ----------------------------
DROP TABLE IF EXISTS `found_item`;
CREATE TABLE `found_item`  (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '招领ID',
  `title` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL COMMENT '标题',
  `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL COMMENT '描述',
  `category_id` bigint NULL DEFAULT NULL COMMENT '分类ID',
  `found_place` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL COMMENT '拾取地点',
  `found_time` datetime NULL DEFAULT NULL COMMENT '拾取时间',
  `contact_name` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL COMMENT '联系人姓名',
  `contact_phone` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL COMMENT '联系电话',
  `images` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL COMMENT '图片(多张用逗号分隔)',
  `user_id` bigint NOT NULL COMMENT '发布用户ID',
  `status` int NOT NULL DEFAULT 0 COMMENT '状态(0待认领,1已认领,2已交接,3已关闭,4已过期)',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `idx_category_id`(`category_id` ASC) USING BTREE,
  INDEX `idx_user_id`(`user_id` ASC) USING BTREE,
  INDEX `idx_status`(`status` ASC) USING BTREE,
  INDEX `idx_status_create_time`(`status` ASC, `create_time` ASC) USING BTREE,
  INDEX `idx_category_status`(`category_id` ASC, `status` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 3 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_general_ci COMMENT = '招领信息表' ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Records of found_item
-- ----------------------------
INSERT INTO `found_item` VALUES (1, '测试04', '测试04测试03测试03测试03测试03测试03', 1, '测试04地点', '2026-02-10 00:00:00', '张三', '15617890981', '/img/1770730568124.jpg', 7, 0, '2026-02-10 21:36:09', '2026-02-10 21:36:09');
INSERT INTO `found_item` VALUES (2, '测试05', '测试05测试05测试05测试05', 2, '测试05地点', '2026-02-10 00:00:00', '张三', '15617890981', '/img/1770730669331.jpg', 7, 1, '2026-02-10 21:37:50', '2026-02-10 21:37:50');

-- ----------------------------
-- Table structure for item_category
-- ----------------------------
DROP TABLE IF EXISTS `item_category`;
CREATE TABLE `item_category`  (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '分类ID',
  `name` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL COMMENT '分类名称',
  `sort` int NULL DEFAULT 0 COMMENT '排序号',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 6 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_general_ci COMMENT = '物品分类表' ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Records of item_category
-- ----------------------------
INSERT INTO `item_category` VALUES (1, '学习用品类', 1, '2026-02-10 20:38:22', '2026-02-10 20:38:22');
INSERT INTO `item_category` VALUES (2, '生活用品类', 2, '2026-02-10 20:39:05', '2026-02-10 20:39:05');
INSERT INTO `item_category` VALUES (3, '电子数码类', 3, '2026-02-10 20:39:17', '2026-02-10 20:39:17');
INSERT INTO `item_category` VALUES (4, '证件类', 4, '2026-02-10 20:39:41', '2026-02-10 20:39:41');
INSERT INTO `item_category` VALUES (5, '其他分类', 5, '2026-02-10 20:39:59', '2026-02-10 20:39:59');

-- ----------------------------
-- Table structure for lost_item
-- ----------------------------
DROP TABLE IF EXISTS `lost_item`;
CREATE TABLE `lost_item`  (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '失物ID',
  `title` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL COMMENT '标题',
  `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL COMMENT '描述',
  `category_id` bigint NULL DEFAULT NULL COMMENT '分类ID',
  `lost_place` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL COMMENT '丢失地点',
  `lost_time` datetime NULL DEFAULT NULL COMMENT '丢失时间',
  `contact_name` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL COMMENT '联系人姓名',
  `contact_phone` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL COMMENT '联系电话',
  `images` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL COMMENT '图片(多张用逗号分隔)',
  `user_id` bigint NOT NULL COMMENT '发布用户ID',
  `status` int NOT NULL DEFAULT 0 COMMENT '状态(0待认领,1已认领,2已交接,3已关闭,4已过期)',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `idx_category_id`(`category_id` ASC) USING BTREE,
  INDEX `idx_user_id`(`user_id` ASC) USING BTREE,
  INDEX `idx_status`(`status` ASC) USING BTREE,
  INDEX `idx_status_create_time`(`status` ASC, `create_time` ASC) USING BTREE,
  INDEX `idx_category_status`(`category_id` ASC, `status` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 4 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_general_ci COMMENT = '失物信息表' ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Records of lost_item
-- ----------------------------
INSERT INTO `lost_item` VALUES (1, '测试01', '测试01测试01测试01测试01地点', 1, '测试01地点', '2026-02-10 02:00:00', '张三', '15617890981', '/img/1770730490017.jpg', 7, 0, '2026-02-10 21:34:51', '2026-02-10 21:34:51');
INSERT INTO `lost_item` VALUES (2, '测试02', '测试02测试02测试02测试02测试02', 2, '测试02地点', '2026-02-10 01:00:00', '张三', '15617890981', '/img/1770730512362.png', 7, 0, '2026-02-10 21:35:13', '2026-02-10 21:35:13');
INSERT INTO `lost_item` VALUES (3, '测试03', '测试03测试03测试03测试03测试03', 5, '测试03地点', '2026-02-10 00:01:00', '张三', '15617890981', '/img/1770730533918.jpeg', 7, 0, '2026-02-10 21:35:34', '2026-02-10 21:35:34');

-- ----------------------------
-- Table structure for notification
-- ----------------------------
DROP TABLE IF EXISTS `notification`;
CREATE TABLE `notification`  (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '通知ID',
  `user_id` bigint NOT NULL COMMENT '接收用户ID',
  `title` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL COMMENT '标题',
  `content` text CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL COMMENT '内容',
  `type` tinyint NOT NULL DEFAULT 0 COMMENT '类型(0系统消息,1申请消息,2审核消息)',
  `related_id` bigint NULL DEFAULT NULL COMMENT '关联ID',
  `is_read` tinyint NOT NULL DEFAULT 0 COMMENT '是否已读(0未读,1已读)',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `idx_user_id`(`user_id` ASC) USING BTREE,
  INDEX `idx_is_read`(`is_read` ASC) USING BTREE,
  INDEX `idx_user_read`(`user_id` ASC, `is_read` ASC) USING BTREE,
  INDEX `idx_create_time`(`create_time` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 5 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_general_ci COMMENT = '通知消息表' ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Records of notification
-- ----------------------------
INSERT INTO `notification` VALUES (1, 7, '新的认领申请', '用户 李四 申请认领您发布的物品：测试01，请及时处理。', 1, 1, 0, '2026-02-10 21:38:38');
INSERT INTO `notification` VALUES (2, 7, '新的认领申请', '用户 李四 申请认领您发布的物品：测试05，请及时处理。', 1, 2, 0, '2026-02-10 21:38:49');
INSERT INTO `notification` VALUES (3, 8, '认领申请已通过', '您申请认领的物品：测试05，审核结果：通过。备注：好的', 2, 2, 0, '2026-02-10 21:39:19');
INSERT INTO `notification` VALUES (4, 8, '认领申请被拒绝', '您申请认领的物品：测试01，审核结果：拒绝。备注：信息不对', 2, 1, 0, '2026-02-10 21:39:26');

-- ----------------------------
-- Table structure for user
-- ----------------------------
DROP TABLE IF EXISTS `user`;
CREATE TABLE `user`  (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '用户ID',
  `username` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL COMMENT '用户名',
  `password` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL COMMENT '密码',
  `name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL COMMENT '真实姓名',
  `phone` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL COMMENT '手机号',
  `email` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL COMMENT '邮箱',
  `avatar` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL COMMENT '头像',
  `role_code` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL DEFAULT 'USER' COMMENT '角色编码(ADMIN/USER)',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `status` int NOT NULL DEFAULT 0 COMMENT '状态(0待审核,1正常,2审核失败,3已禁用,4已锁定,5已过期)',
  `sex` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL COMMENT '性别',
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `uk_username`(`username` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 11 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_general_ci COMMENT = '用户表' ROW_FORMAT = DYNAMIC;

-- ----------------------------
-- Records of user
-- ----------------------------
INSERT INTO `user` VALUES (1, 'admin', '$2a$10$S7fPW1PZXknUl1cZJlcOK.xcSrMV1w68kcB7JB4sknKJpti/HOrnC', '系统管理员', '15617890981', NULL, '/img/1770639578796.jpg', 'ADMIN', '2025-06-23 16:59:00', '2026-02-09 21:33:17', 1, '');
INSERT INTO `user` VALUES (7, 'zhangsan', '$2a$10$0e8IpuUQcpMOoODJOvLEO.qgn2DGmLUPwuMv6G5cGDLxGuGrfVtE2', '张三', '15617890981', 'zhangsan@qq.com', '/img/1770639558642.jpg', 'USER', '2026-02-09 20:17:38', '2026-02-09 21:33:15', 1, '男');
INSERT INTO `user` VALUES (8, 'lisi', '$2a$10$dl8YWfomCTn2omRZBlYt6uirK7xFgDeMTJwlk4UcPaPjHxiKAIsw.', '李四', '15617890981', 'lisi@qq.com', '/img/1770724354854.jpg', 'USER', '2026-02-09 20:17:59', '2026-02-10 19:52:34', 1, '男');
INSERT INTO `user` VALUES (9, 'ww', '$2a$10$A3urUu0dk7R6KyKqMX3SDO7is79XdB6f/FnqO0rLgC1rnbUpTjN1G', '王五', '12343212345', 'ww@qq.com', NULL, 'USER', '2026-02-10 20:56:54', '2026-02-10 20:58:21', 1, '男');
INSERT INTO `user` VALUES (10, 'lq', '$2a$10$3nOT3laO2V4pkwyUPubDnOjptG3JgamFu7w0Ezs5Z/zgoEKM3lDBi', NULL, NULL, 'lq@qq.com', NULL, 'USER', '2026-02-10 21:40:37', '2026-02-10 21:40:37', 1, NULL);

SET FOREIGN_KEY_CHECKS = 1;
