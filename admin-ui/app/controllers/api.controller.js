const CoreService = require("../services/core.service");

const coreService = new CoreService();

async function getEmulatorStatus(req, res, next) {
  const status = await coreService.getEmulatorStatus();
  res.end(JSON.stringify({status}))
}

async function getWhatsappAuthStatus(req, res, next) {
  const status = await coreService.getWhatsappAuthStatus();
  res.end(JSON.stringify({status}));
}

async function loadInterestedStatusOfParsedClientsFromAutoria(req, res, next) {
  res.end(await coreService.loadInterestedStatusOfParsedClientsFromAutoria());
}

async function loadConfig(req, res, next) {
  res.end(await coreService.loadConfig())
}

async function runWhatsappAuthByQr(req, res, next) {
  const result = await coreService.runWhatsappAuthByQr();
  res.statusCode = result ? 200 : 500;
  res.end(JSON.stringify(result));
}

async function getWhatsappAuthQrImage(req, res, next) {
  res.sendFile(coreService.getWhatsappAuthQrImagePath());
}

async function setWhatsappSpamMessage(req, res, next) {
  let json = '';
  req.on('data', (chunk) => {
    json += chunk;
  });

  req.on('end', () => {
    const data = JSON.parse(json);
    coreService.setWhatsappSpamMessage(data.message);
    res.statusCode = 200;
    res.end(JSON.stringify(true));
  })
}

async function getWhatsappSpamMessage(req, res, next) {
  res.end(JSON.stringify({spam_message: await coreService.getWhatsappSpamMessage()}));
}

async function logoutFromWhatsapp(req, res, next) {
  await coreService.logoutFromWhatsapp();
  res.end(JSON.stringify({auth: false}));
}

async function loadProcessQueueList(req, res, next) {
  res.json(await coreService.loadProcessQueueList());
}

async function addParseJobToProcessQueue(req, res, next) {
  let data = '';

  req.on('data', (chunk) => {
    data += chunk;
  });

  req.on('end', () => {
    new CoreService().addParseJobToProcessQueue(data);
    res.statusCode = 200;
    res.end(JSON.stringify(true));
  })
}

async function getEmulatorScreenshot(req, res, next) {
  res.sendFile(await coreService.getEmulatorScreenshot());
}

module.exports = {
  getEmulatorStatus,
  getEmulatorScreenshot,
  getWhatsappSpamMessage,
  getWhatsappAuthStatus,
  loadInterestedStatusOfParsedClientsFromAutoria,
  loadConfig,
  runWhatsappAuthByQr,
  getWhatsappAuthQrImage,
  setWhatsappSpamMessage,
  logoutFromWhatsapp,
  loadProcessQueueList,
  addParseJobToProcessQueue
}