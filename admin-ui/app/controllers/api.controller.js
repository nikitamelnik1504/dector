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

async function runWhatsappAuthByQr(req, res, next) {
  const result = await coreService.runWhatsappAuthByQr();
  res.statusCode(result ? 200 : 500);
  res.end(JSON.stringify(result));
}

async function getWhatsappAuthQrImage(req, res, next) {
  res.sendFile(coreService.getWhatsappAuthQrImagePath());
}

module.exports = {
  getWhatsappAuthStatus,
  loadInterestedStatusOfParsedClientsFromAutoria,
  loadConfig,
  runWhatsappAuthByQr,
  getWhatsappAuthQrImage
}