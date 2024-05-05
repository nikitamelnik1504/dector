const SystemService = require('../services/system.service');

async function getVersion(req, res, next) {
  const systemService = new SystemService();
  res.json({version: systemService.getVersion()})
}

module.exports = {getVersion}
