async function loadInterestedStatusOfParsedClientsFromAutoria(req, res, next) {
  res.end(await coreService.loadInterestedStatusOfParsedClientsFromAutoria());
}

async function loadConfig(req, res, next) {
  res.end(await coreService.loadConfig())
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
  res.end(JSON.stringify({auth: await coreService.logoutFromWhatsapp()}));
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

module.exports = {
  getWhatsappSpamMessage,
  loadInterestedStatusOfParsedClientsFromAutoria,
  loadConfig,
  setWhatsappSpamMessage,
  logoutFromWhatsapp,
  loadProcessQueueList,
  addParseJobToProcessQueue
}