const chalk = require('chalk');
const { getDb } = require('../db');

function formatValue(val, indent = '') {
  if (val === null) return chalk.gray('null');
  if (val === undefined) return chalk.gray('undefined');
  if (typeof val === 'string') return chalk.green(`"${val}"`);
  if (typeof val === 'number') return chalk.cyan(String(val));
  if (typeof val === 'boolean') return chalk.magenta(String(val));
  if (val instanceof Date) return chalk.yellow(val.toISOString());
  if (Array.isArray(val)) {
    if (val.length === 0) return chalk.gray('[]');
    return '[\n' + val.map(v => `${indent}  ${formatValue(v, indent)}`).join(',\n') + '\n' + indent + ']';
  }
  if (typeof val === 'object') {
    const entries = Object.entries(val);
    if (entries.length === 0) return chalk.gray('{}');
    return '{\n' + entries.map(([k, v]) => `${indent}  ${chalk.blue(k)}: ${formatValue(v, indent)}`).join(',\n') + '\n' + indent + '}';
  }
  return String(val);
}

async function findCommand(collectionName, options) {
  try {
    const db = getDb();
    const collection = db.collection(collectionName);

    // 解析查询条件
    let query = {};
    try {
      if (options.query && options.query !== '{}') {
        query = JSON.parse(options.query);
      }
    } catch (e) {
      console.error(chalk.red('❌ 查询条件 JSON 解析失败:'), e.message);
      process.exit(1);
    }

    const limit = parseInt(options.limit) || 10;
    
    console.log(chalk.blue(`\n🔍 查询集合: ${chalk.green(collectionName)}`));
    if (Object.keys(query).length > 0) {
      console.log(chalk.gray(`   条件: ${JSON.stringify(query)}`));
    }
    console.log(chalk.gray('─'.repeat(60)));

    const cursor = collection.find(query).limit(limit);
    const results = await cursor.toArray();

    if (results.length === 0) {
      console.log(chalk.yellow('📭 没有找到匹配的文档'));
      return;
    }

    console.log(chalk.green(`\n📋 找到 ${results.length} 个文档:\n`));
    
    results.forEach((doc, index) => {
      console.log(chalk.cyan(`【文档 ${index + 1}】`));
      // 移除 _id 的 hex 显示使其更简洁
      if (doc._id) {
        console.log(`  ${chalk.blue('_id')}: ${chalk.yellow(doc._id.toString())}`);
      }
      for (const [key, value] of Object.entries(doc)) {
        if (key !== '_id') {
          console.log(`  ${chalk.blue(key)}: ${formatValue(value, '  ')}`);
        }
      }
      console.log();
    });

  } catch (err) {
    console.error(chalk.red('❌ 查询失败:'), err.message);
    process.exit(1);
  }
}

module.exports = { findCommand };
