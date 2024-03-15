const ChatterService = require('../services/chatter.service');

async function authStatus(req, res, next) {
  const chatterService = new ChatterService();
  const chatter = await chatterService.getWhatsappChatter();
  const status = await chatter.getAuthenticationStatus() ? 'authenticated' : 'not authenticated';
  res.end(JSON.stringify({status}));
}

async function auth(req, res, next) {
  const chatterService = new ChatterService();
  const chatter = await chatterService.getWhatsappChatter();
  res.sendFile(await chatter.authenticate());
}

async function deauth(req, res, next) {
  const chatterService = new ChatterService();
  const chatter = await chatterService.getWhatsappChatter();
  await chatter.deauthenticate();
  res.end();
}

module.exports = {authStatus, auth, deauth};
