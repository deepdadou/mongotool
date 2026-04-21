const chalk = require('chalk');
const { getDb } = require('../db');

async function insertCommand(collectionName, jsonStr) {
  try {
    const db = getDb();
    const collection = db.collection(collectionName);

    // 解析 JSON 数据
    let data;
    try {
      data = JSON.parse(jsonStr);
    } catch (e) {
      console.error(chalk.red('❌ JSON 格式错误:'), e.message);
      process.exit(1);
    }

    // 支持单条和批量插入
    let result;
    if (Array.isArray(data)) {
      result = await collection.insertMany(data);
      console.log(chalk.green(`\n✅ 成功插入 ${result.insertedCount} 条文档`));
      if (result.insertedIds) {
        console.log(chalk.gray('   插入的文档 ID:'));
        Object.values(result.insertedIds).forEach((id, i) => {
          console.log(chalk.cyan(`   ${i + 1}. ${id}`));
        });
      }
    } else {
      result = await collection.insertOne(data);
      console.log(chalk.green(`\n✅ 成功插入 1 条文档`));
      console.log(chalk.cyan(`   文档 ID: ${result.insertedId}`));
    }

  } catch (err) {
    console.error(chalk.red('❌ 插入失败:'), err.message);
    process.exit(1);
  }
}

module.exports = { insertCommand };
