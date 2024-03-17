const ChatterService = require('../services/chatter.service');

async function authStatus(req, res, next) {
  const chatterService = new ChatterService();
  const chatter = await chatterService.getWhatsappChatter();
  const status = await chatter.getAuthenticationStatus() ? 'authenticated' : 'not authenticated'; // @todo Handle throw in 3.0.0 version.
  res.end(JSON.stringify({status}));
}

async function auth(req, res, next) {
  const chatterService = new ChatterService();
  const chatter = await chatterService.getWhatsappChatter();
  res.sendFile(await chatter.authenticate()); // @todo Handle throw in 3.0.0 version.
}

async function deauth(req, res, next) {
  const chatterService = new ChatterService();
  const chatter = await chatterService.getWhatsappChatter();
  await chatter.deauthenticate(); // @todo Handle throw in 3.0.0 version.
  res.end();
}

async function chatMessage(req, res, next) {
  const chatterService = new ChatterService();
  const chatter = await chatterService.getWhatsappChatter();

  if (req.method === 'POST') {
    // @todo Implement middleware in 3.0.0 version.
    res.end(JSON.stringify({message: await chatter.setChatMessage(req.body.message)}));
  }

  if (req.method === 'GET') {
    res.end(JSON.stringify({message: await chatter.getChatMessage()}));
  }
}

module.exports = {authStatus, auth, deauth, chatMessage};
