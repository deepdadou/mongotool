const chalk = require('chalk');
const { getDb, getClient } = require('../db');

function formatBytes(bytes) {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

async function statsCommand() {
  try {
    const db = getDb();
    const client = getClient();

    console.log(chalk.green('\n📊 数据库统计信息'));
    console.log(chalk.gray('═'.repeat(60)));

    // 获取数据库状态
    const dbStats = await db.stats();
    
    console.log(chalk.cyan('\n  数据库信息'));
    console.log(chalk.gray('  ─────────────────────────────────────────────────'));
    console.log(`  ${chalk.blue('数据库名称:')} ${chalk.green(dbStats.db)}`);
    console.log(`  ${chalk.blue('集合数量:')}   ${chalk.yellow(dbStats.collections)}`);
    console.log(`  ${chalk.blue('文档总数:')}   ${chalk.yellow(dbStats.objects)}`);
    console.log(`  ${chalk.blue('数据大小:')}   ${chalk.green(formatBytes(dbStats.dataSize))}`);
    console.log(`  ${chalk.blue('存储大小:')}   ${chalk.green(formatBytes(dbStats.storageSize))}`);
    console.log(`  ${chalk.blue('索引数量:')}   ${chalk.yellow(dbStats.indexes)}`);
    console.log(`  ${chalk.blue('索引大小:')}   ${chalk.green(formatBytes(dbStats.indexSize))}`);
    console.log(`  ${chalk.blue('文件大小:')}   ${chalk.green(formatBytes(dbStats.fileSize))}`);

    // 连接状态
    console.log(chalk.cyan('\n  连接状态'));
    console.log(chalk.gray('  ─────────────────────────────────────────────────'));
    const isConnected = client.topology && client.topology.isConnected();
    console.log(`  ${chalk.blue('连接状态:')}   ${isConnected ? chalk.green('已连接') : chalk.red('已断开')}`);

    // 各集合详情
    console.log(chalk.cyan('\n  集合详情'));
    console.log(chalk.gray('  ─────────────────────────────────────────────────'));
    
    const collections = await db.listCollections().toArray();
    if (collections.length === 0) {
      console.log(chalk.yellow('  无集合'));
    } else {
      // 表头
      console.log(chalk.gray('  ' + '名称'.padEnd(25) + '文档数'.padEnd(12) + '大小'));
      console.log(chalk.gray('  ' + '─'.repeat(60)));
      
      let totalDocs = 0;
      let totalSize = 0;
      
      for (const col of collections) {
        const stats = await db.collection(col.name).stats();
        const name = col.name.length > 23 ? col.name.substring(0, 20) + '...' : col.name;
        console.log(
          '  ' + 
          chalk.green(name.padEnd(25)) + 
          chalk.yellow(String(stats.count).padEnd(12)) + 
          chalk.gray(formatBytes(stats.size))
        );
        totalDocs += stats.count;
        totalSize += stats.size;
      }
      
      console.log(chalk.gray('  ' + '─'.repeat(60)));
      console.log(
        '  ' + 
        chalk.blue('总计'.padEnd(25)) + 
        chalk.yellow(String(totalDocs).padEnd(12)) + 
        chalk.gray(formatBytes(totalSize))
      );
    }

    console.log(chalk.gray('\n  ═'.repeat(60)));
    console.log(chalk.gray('  查询时间:') + ` ${new Date().toLocaleString('zh-CN')}`);

  } catch (err) {
    console.error(chalk.red('❌ 获取统计信息失败:'), err.message);
    process.exit(1);
  }
}

module.exports = { statsCommand };
