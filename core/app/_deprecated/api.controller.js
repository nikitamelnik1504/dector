async function loadInterestedStatusOfParsedClientsFromAutoria(req, res, next) {
  res.end(await coreService.loadInterestedStatusOfParsedClientsFromAutoria());
}

async function loadConfig(req, res, next) {
  res.end(await coreService.loadConfig())
}

async function getWhatsappSpamMessage(req, res, next) {
  res.end(JSON.stringify({spam_message: await coreService.getWhatsappSpamMessage()}));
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
  loadProcessQueueList,
  addParseJobToProcessQueue
}