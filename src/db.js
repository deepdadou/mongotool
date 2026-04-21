const { MongoClient } = require('mongodb');
const chalk = require('chalk');

let client = null;
let currentUri = null;

async function connect(uri) {
  if (client && client.topology && client.topology.isConnected()) {
    console.log(chalk.yellow('⚠️  已经连接，请先断开'));
    return client;
  }

  try {
    console.log(chalk.blue('🔄 正在连接数据库...'));
    client = new MongoClient(uri, {
      maxPoolSize: 5,
      serverSelectionTimeoutMS: 5000,
    });
    await client.connect();
    currentUri = uri;
    
    // 隐藏密码显示
    const safeUri = uri.replace(/\/\/([^:]+):([^@]+)@/, '//$1:***@');
    console.log(chalk.green('✅ 连接成功!'));
    console.log(chalk.gray(`   URI: ${safeUri}`));
    
    return client;
  } catch (err) {
    console.error(chalk.red('❌ 连接失败:'), err.message);
    throw err;
  }
}

function getClient() {
  return client;
}

function getDb() {
  if (!client) {
    throw new Error('请先使用 connect 命令连接数据库');
  }
  return client.db();
}

async function disconnect() {
  if (client) {
    await client.close();
    client = null;
    currentUri = null;
  }
}

module.exports = {
  connect,
  getClient,
  getDb,
  disconnect
};
