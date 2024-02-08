const CoreService = require("../services/core.service");

const coreService = new CoreService();

async function getWhatsappAuthStatus(req, res, next) {
  const status = await coreService.getWhatsappAuthStatus();
  res.end(status);
}

async function loadInterestedStatusOfParsedClientsFromAutoria(req, res, next) {
  res.end(await coreService.loadInterestedStatusOfParsedClientsFromAutoria());
}

async function loadConfig(req, res, next) {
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

async function setWhatsappChatMessage(req, res, next) {
  let json = '';
  req.on('data', (chunk) => {
    json += chunk;
  });

  req.on('end', () => {
    const data = JSON.parse(json);
    coreService.setWhatsappChatMessage(data.message);
    res.statusCode = 200;
    res.end(JSON.stringify(true));
  })
}

async function logoutFromWhatsapp(req, res, next) {
  await coreService.logoutFromWhatsapp();
  res.end();
}

async function loadProcessList(req, res, next) {
  res.json(await coreService.loadProcessList());
}

module.exports = {
  getWhatsappAuthStatus,
  loadInterestedStatusOfParsedClientsFromAutoria,
  loadConfig,
  runWhatsappAuthByQr,
  getWhatsappAuthQrImage,
  setWhatsappChatMessage,
  logoutFromWhatsapp,
  loadProcessList
}