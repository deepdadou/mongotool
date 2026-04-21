const chalk = require('chalk');
const { connect } = require('../db');

async function connectCommand(uri) {
  try {
    await connect(uri);
  } catch (err) {
    console.error(chalk.red('连接失败:'), err.message);
    process.exit(1);
  }
}

module.exports = { connectCommand };
