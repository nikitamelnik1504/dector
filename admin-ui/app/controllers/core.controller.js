const CoreService = require("../services/core.service");
const coreService = new CoreService();

async function clientsController(req, res, next) {
  res.render('clients');
  // @todo Insert /api/loadInterestedStatusOfParsedClientsFromAutoria call to template.
}

async function configController(req, res, next) {
  res.render('config', {'spam_message': await coreService.getWhatsappSpamMessage()});
  // @todo Insert /api/getWhatsappAuthStatus call to template.
}

async function createJobController(req, res, next) {
  res.render('create-job');
}

async function processingController(req, res, next) {
  res.render('processing');
}

module.exports = {
  clientsController,
  configController,
  createJobController,
  processingController,
}
