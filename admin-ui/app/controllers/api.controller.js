const CoreService = require("../services/core.service");

const coreService = new CoreService();

async function getWhatsappAuthStatus(req, res, next) {
  const status = await coreService.getWhatsappAuthStatus();
  res.end(status);
}

module.exports = {
  getWhatsappAuthStatus
}