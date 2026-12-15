-- ============================================
-- 乡村振兴助农商城 数据库结构
-- MySQL 8 / utf8mb4
-- 用法：mysql -u root -p < sql/schema.sql
-- ============================================

CREATE DATABASE IF NOT EXISTS farm_mall
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE farm_mall;

-- 用户表：role 0=买家 1=管理员
CREATE TABLE IF NOT EXISTS users (
  id            BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  username      VARCHAR(50)  NOT NULL COMMENT '用户名',
  password_hash VARCHAR(255) NOT NULL COMMENT 'bcrypt 密码哈希',
  phone         VARCHAR(20)  NOT NULL COMMENT '手机号',
  role          TINYINT      NOT NULL DEFAULT 0 COMMENT '0买家 1管理员',
  created_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_users_username (username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户表';

-- 商品分类表
CREATE TABLE IF NOT EXISTS categories (
  id         BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  name       VARCHAR(100) NOT NULL COMMENT '分类名称',
  sort       INT          NOT NULL DEFAULT 0 COMMENT '排序值，越小越靠前',
  created_at DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='商品分类表';

-- 商品表
CREATE TABLE IF NOT EXISTS products (
  id          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  category_id BIGINT UNSIGNED NOT NULL COMMENT '分类ID',
  name        VARCHAR(150) NOT NULL COMMENT '商品名称',
  subtitle    VARCHAR(255) DEFAULT NULL COMMENT '副标题',
  price       DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '售价',
  stock       INT          NOT NULL DEFAULT 0 COMMENT '库存',
  cover       VARCHAR(500) DEFAULT NULL COMMENT '封面图',
  images      TEXT         COMMENT '商品图集JSON数组',
  description TEXT         COMMENT '商品详情',
  origin      VARCHAR(100) DEFAULT NULL COMMENT '产地',
  status      TINYINT      NOT NULL DEFAULT 1 COMMENT '1上架 0下架',
  created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_products_category_status (category_id, status),
  CONSTRAINT fk_products_category FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='商品表';

-- 购物车表
CREATE TABLE IF NOT EXISTS cart (
  id         BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id    BIGINT UNSIGNED NOT NULL COMMENT '用户ID',
  product_id BIGINT UNSIGNED NOT NULL COMMENT '商品ID',
  quantity   INT          NOT NULL DEFAULT 1 COMMENT '数量',
  created_at DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_cart_user_product (user_id, product_id),
  KEY idx_cart_user (user_id),
  CONSTRAINT fk_cart_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_cart_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='购物车表';

-- 订单表：status 0待付款 1待发货 2待收货 3已完成 4已取消
CREATE TABLE IF NOT EXISTS orders (
  id           BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  order_no     VARCHAR(64)  NOT NULL COMMENT '订单号',
  user_id      BIGINT UNSIGNED NOT NULL COMMENT '下单用户ID',
  total_amount DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '订单总额',
  status       TINYINT      NOT NULL DEFAULT 0 COMMENT '0待付款 1待发货 2待收货 3已完成 4已取消',
  receiver     VARCHAR(50)  NOT NULL COMMENT '收货人',
  phone        VARCHAR(20)  NOT NULL COMMENT '收货手机号',
  address      VARCHAR(255) NOT NULL COMMENT '收货地址',
  created_at   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_orders_order_no (order_no),
  KEY idx_orders_user_status (user_id, status),
  CONSTRAINT fk_orders_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='订单表';

-- 订单明细表
CREATE TABLE IF NOT EXISTS order_items (
  id           BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  order_id     BIGINT UNSIGNED NOT NULL COMMENT '订单ID',
  product_id   BIGINT UNSIGNED NOT NULL COMMENT '商品ID',
  product_name VARCHAR(150) NOT NULL COMMENT '下单时商品名称快照',
  price        DECIMAL(10,2) NOT NULL COMMENT '下单时单价快照',
  quantity     INT          NOT NULL COMMENT '数量',
  subtotal     DECIMAL(10,2) NOT NULL COMMENT '小计',
  created_at   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_order_items_order (order_id),
  CONSTRAINT fk_order_items_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='订单明细表';

-- 收货地址表
CREATE TABLE IF NOT EXISTS addresses (
  id         BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id    BIGINT UNSIGNED NOT NULL COMMENT '用户ID',
  receiver   VARCHAR(50)  NOT NULL COMMENT '收货人',
  phone      VARCHAR(20)  NOT NULL COMMENT '手机号',
  address    VARCHAR(255) NOT NULL COMMENT '详细地址',
  is_default TINYINT      NOT NULL DEFAULT 0 COMMENT '0否 1默认',
  created_at DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_addresses_user (user_id),
  CONSTRAINT fk_addresses_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='收货地址表';
