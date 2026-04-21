const chalk = require('chalk');
const { getDb } = require('../db');

async function collectionsCommand() {
  try {
    const db = getDb();
    const collections = await db.listCollections().toArray();
    
    if (collections.length === 0) {
      console.log(chalk.yellow('📭 数据库中没有集合'));
      return;
    }

    console.log(chalk.green('\n🗂️  数据库集合列表:'));
    console.log(chalk.gray('─'.repeat(50)));
    
    // 彩色表格输出
    const header = [
      chalk.cyan('序号'),
      chalk.cyan('集合名称'),
      chalk.cyan('文档数')
    ].join('  ');
    console.log(header);
    console.log(chalk.gray('─'.repeat(50)));

    for (let i = 0; i < collections.length; i++) {
      const col = collections[i];
      const count = await db.collection(col.name).countDocuments();
      const row = [
        chalk.white(String(i + 1).padStart(3)),
        chalk.green(col.name),
        chalk.yellow(String(count).padStart(6))
      ].join('  ');
      console.log(row);
    }
    
    console.log(chalk.gray('─'.repeat(50)));
    console.log(chalk.blue(`总计: ${collections.length} 个集合`));
  } catch (err) {
    console.error(chalk.red('❌ 获取集合列表失败:'), err.message);
    process.exit(1);
  }
}

module.exports = { collectionsCommand };
