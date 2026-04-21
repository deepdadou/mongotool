# 🗄️ mongotool

> 简单的 MongoDB 数据库管理 CLI 工具

## 安装

```bash
npm install -g @mazhu/mongotool
```

## 使用方法

### 连接数据库
```bash
mongotool connect mongodb://localhost:27017
mongotool connect mongodb://user:password@host:27017/database
```

### 列出所有集合
```bash
mongotool collections
```

### 查询数据
```bash
# 查询所有文档
mongotool find users

# 带查询条件
mongotool find users --query '{"status": "active"}'

# 限制返回条数
mongotool find users --limit 20
```

### 插入数据
```bash
# 插入单条
mongotool insert users '{"name": "张三", "email": "zhang@example.com"}'

# 批量插入
mongotool insert users '[{"name": "李四"}, {"name": "王五"}]'
```

### 查看统计信息
```bash
mongotool stats
```

### 断开连接
```bash
mongotool disconnect
```

## 截图

```
🗄️  MongoDB 管理 CLI 工具 v1.0.0

📊 数据库统计信息
════════════════════════════════════════════════════════════
  数据库信息
  ────────────────────────────────────────────────────────
  数据库名称:   mydb
  集合数量:     5
  文档总数:     1234
  数据大小:     2.5 MB
  ...
```

## License

MIT
