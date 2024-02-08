const CoreService = require("../services/core.service");

const coreService = new CoreService();

async function getWhatsappAuthStatus(req, res, next) {
  const status = await coreService.getWhatsappAuthStatus();
  res.end(status);
}

async function loadInterestedStatusOfParsedClientsFromAutoria(req, res, next) {
  res.end(await coreService.loadInterestedStatusOfParsedClientsFromAutoria());
}

async function loadConfig(req, res, next){
  res.end(coreService.loadConfig())
}

module.exports = {
  getWhatsappAuthStatus,
  loadInterestedStatusOfParsedClientsFromAutoria,
  loadConfig
}