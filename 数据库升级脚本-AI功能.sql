-- ============================================
-- 失物招领平台 - AI功能数据库升级脚本
-- 版本: v2.0
-- 日期: 2026-03-23
-- ============================================

-- 1. 修改物品分类表，支持二级分类和AI识别
ALTER TABLE item_category 
ADD COLUMN parent_id BIGINT DEFAULT 0 COMMENT '父分类ID，0表示一级分类' AFTER name,
ADD COLUMN level INT DEFAULT 1 COMMENT '分类层级：1-一级，2-二级' AFTER parent_id,
ADD COLUMN icon VARCHAR(200) COMMENT '分类图标' AFTER level,
ADD COLUMN description VARCHAR(200) COMMENT '分类描述' AFTER sort,
ADD COLUMN keywords VARCHAR(500) COMMENT 'AI识别关键词（逗号分隔）' AFTER description,
ADD INDEX idx_parent_id (parent_id),
ADD INDEX idx_level (level);

-- 2. 清空现有分类数据（如果需要重新初始化）
-- TRUNCATE TABLE item_category;

-- 3. 插入新的分类数据

-- 一级分类
INSERT INTO item_category (name, parent_id, level, sort, description, keywords) VALUES
('证件类', 0, 1, 1, '各类证件和卡片', '证件,身份证,学生证,校园卡,护照,驾驶证,银行卡,会员卡'),
('电子产品', 0, 1, 2, '手机、电脑等电子设备', '手机,电脑,耳机,充电器,平板,相机,iPad,iPhone,MacBook,笔记本'),
('生活用品', 0, 1, 3, '日常生活用品', '钱包,钥匙,雨伞,水杯,眼镜,包,背包,手提包,保温杯'),
('图书资料', 0, 1, 4, '书籍和学习资料', '书,教材,笔记,资料,课本,教科书,参考书'),
('运动器材', 0, 1, 5, '运动和健身用品', '球,篮球,足球,羽毛球,网球,乒乓球,健身,运动鞋'),
('其他物品', 0, 1, 6, '未分类物品', '其他,未知,杂物');

-- 二级分类 - 证件类
INSERT INTO item_category (name, parent_id, level, sort, description, keywords) VALUES
('身份证件', 1, 2, 1, '身份证、护照等', '身份证,护照,驾驶证,港澳通行证,台湾通行证'),
('学生证件', 1, 2, 2, '学生证、校园卡等', '学生证,校园卡,借书证,学生卡,一卡通'),
('会员卡', 1, 2, 3, '各类会员卡', '会员卡,健身卡,图书证,银行卡,信用卡,储蓄卡'),
('其他证件', 1, 2, 4, '其他类型证件', '其他证件,工作证,出入证');

-- 二级分类 - 电子产品
INSERT INTO item_category (name, parent_id, level, sort, description, keywords) VALUES
('手机', 2, 2, 1, '智能手机、功能机', '手机,iPhone,华为,小米,OPPO,vivo,三星,荣耀,realme'),
('电脑平板', 2, 2, 2, '笔记本、平板电脑', '笔记本,电脑,MacBook,iPad,平板,Surface,联想,戴尔'),
('耳机音响', 2, 2, 3, '耳机、音箱等音频设备', '耳机,AirPods,音箱,蓝牙耳机,有线耳机,头戴式耳机'),
('数码配件', 2, 2, 4, '充电器、数据线等', '充电器,数据线,移动电源,充电宝,Type-C,Lightning,USB'),
('其他电子产品', 2, 2, 5, '相机、手表等', '相机,手表,智能手环,Kindle,电子书,游戏机');

-- 二级分类 - 生活用品
INSERT INTO item_category (name, parent_id, level, sort, description, keywords) VALUES
('钱包钥匙', 3, 2, 1, '钱包、钥匙等', '钱包,钥匙,钥匙扣,钥匙链,卡包'),
('文具用品', 3, 2, 2, '笔、本子等文具', '笔,本子,文件夹,笔记本,橡皮,尺子,圆规,铅笔,钢笔'),
('日用品', 3, 2, 3, '雨伞、水杯等', '雨伞,水杯,眼镜,保温杯,太阳镜,近视镜'),
('服饰配饰', 3, 2, 4, '衣物、鞋帽、包包等', '衣服,鞋子,帽子,包包,首饰,手表,围巾,手套,背包,手提包'),
('其他生活用品', 3, 2, 5, '其他日常用品', '其他生活用品,化妆品,护肤品');

-- 二级分类 - 图书资料
INSERT INTO item_category (name, parent_id, level, sort, description, keywords) VALUES
('教材教辅', 4, 2, 1, '教科书、辅导书', '教材,教科书,辅导书,练习册,试卷'),
('课外读物', 4, 2, 2, '小说、杂志等', '小说,杂志,漫画,课外书,文学'),
('笔记资料', 4, 2, 3, '笔记、讲义等', '笔记,讲义,资料,复习资料,学习资料'),
('其他书籍', 4, 2, 4, '其他类型书籍', '其他书籍,工具书,字典');

-- 二级分类 - 运动器材
INSERT INTO item_category (name, parent_id, level, sort, description, keywords) VALUES
('球类', 5, 2, 1, '篮球、足球等', '篮球,足球,羽毛球,网球,乒乓球,排球,羽毛球拍,网球拍'),
('健身器材', 5, 2, 2, '哑铃、瑜伽垫等', '哑铃,瑜伽垫,跳绳,拉力器,健身器材'),
('运动配件', 5, 2, 3, '运动鞋、护具等', '运动鞋,护膝,护腕,运动服,运动包'),
('其他运动用品', 5, 2, 4, '其他运动相关', '其他运动用品,滑板,轮滑');

-- 4. 创建AI识别记录表（可选，用于统计和优化）
CREATE TABLE IF NOT EXISTS ai_recognition_log (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT COMMENT '用户ID',
    image_url VARCHAR(500) COMMENT '图片URL',
    recognition_type VARCHAR(50) COMMENT '识别类型：image/description',
    input_data TEXT COMMENT '输入数据（JSON格式）',
    output_data TEXT COMMENT '输出数据（JSON格式）',
    confidence DECIMAL(5,2) COMMENT '置信度',
    is_applied TINYINT DEFAULT 0 COMMENT '是否被用户应用：0-否，1-是',
    processing_time INT COMMENT '处理时间（毫秒）',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_user_id (user_id),
    INDEX idx_create_time (create_time)
) COMMENT 'AI识别记录表';

-- 5. 更新现有分类数据的关键词（如果已有数据）
UPDATE item_category SET keywords = '证件,身份证,学生证,校园卡' WHERE name = '证件类' AND level = 1;
UPDATE item_category SET keywords = '手机,电脑,耳机,充电器' WHERE name = '电子产品' AND level = 1;
UPDATE item_category SET keywords = '钱包,钥匙,雨伞,水杯' WHERE name = '生活用品' AND level = 1;

-- 6. 查询验证
SELECT 
    c1.id as parent_id,
    c1.name as parent_name,
    c2.id as child_id,
    c2.name as child_name,
    c2.keywords
FROM item_category c1
LEFT JOIN item_category c2 ON c1.id = c2.parent_id
WHERE c1.level = 1
ORDER BY c1.sort, c2.sort;

-- 7. 统计信息
SELECT 
    level,
    COUNT(*) as count,
    GROUP_CONCAT(name SEPARATOR ', ') as categories
FROM item_category
GROUP BY level;

COMMIT;

-- ============================================
-- 升级完成
-- ============================================
