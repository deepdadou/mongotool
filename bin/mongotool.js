#!/usr/bin/env node

const { program } = require('commander');
const chalk = require('chalk');
const { connectCommand } = require('../src/commands/connect');
const { collectionsCommand } = require('../src/commands/collections');
const { findCommand } = require('../src/commands/find');
const { insertCommand } = require('../src/commands/insert');
const { statsCommand } = require('../src/commands/stats');
const { getClient } = require('../src/db');

program
  .name('mongotool')
  .description(chalk.green('🗄️  MongoDB 管理 CLI 工具'))
  .version('1.0.0');

program
  .command('connect <uri>')
  .description('连接 MongoDB 数据库')
  .action(connectCommand);

program
  .command('collections')
  .description('列出所有集合')
  .action(collectionsCommand);

program
  .command('find <collection>')
  .description('查询集合中的数据')
  .option('-q, --query <json>', '查询条件 (JSON)', '{}')
  .option('-l, --limit <number>', '返回条数限制', '10')
  .action(findCommand);

program
  .command('insert <collection> <json>')
  .description('插入数据到集合')
  .action(insertCommand);

program
  .command('stats')
  .description('显示数据库统计信息')
  .action(statsCommand);

program
  .command('disconnect')
  .description('断开数据库连接')
  .action(async () => {
    const client = getClient();
    if (client && client.topology && client.topology.isConnected()) {
      await client.close();
      console.log(chalk.green('✅ 已断开数据库连接'));
    } else {
      console.log(chalk.yellow('⚠️  未连接数据库'));
    }
    process.exit(0);
  });

// 全局错误处理
process.on('unhandledRejection', (err) => {
  console.error(chalk.red('❌ 错误:'), err.message);
  process.exit(1);
});

program.parse();
