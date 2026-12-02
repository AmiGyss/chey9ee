-- 白名单表，存放允许留言的邀请码
CREATE TABLE IF NOT EXISTS whitelist (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  token TEXT UNIQUE NOT NULL, -- 邀请码，唯一
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 留言表
CREATE TABLE IF NOT EXISTS comments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  content TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 手动插入一个测试用的邀请码，你可以改成任何你想要的字符串
INSERT INTO whitelist (token) VALUES ('7Kp2Mx9QwA');