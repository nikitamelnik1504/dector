const {ChatterService, ChatterError} = require('../services/chatter.service');

async function authStatus(req, res, next) {
  if (req.query.userId === undefined) {
    res.end(JSON.stringify({error: 'Error. Missing userId arg in the request.'}));
    return;
  }

  const chatterService = new ChatterService();
  const chatter = chatterService.getWhatsappChatter(+req.query.userId);
  let status;

  try {
    status = await chatter.getAuthorAuthorizationStatus() ? 'authenticated' : 'not authenticated';
  } catch (error) {
    if (error instanceof ChatterError && error.statusCode === 31) {
      res.end(JSON.stringify({status: 'device_is_busy'}));
      return;
    }
  }

  res.end(JSON.stringify({status}));
}

async function auth(req, res, next) {
  if (req.body.userId === undefined) {
    res.end(JSON.stringify({error: 'Error. Missing userId arg in the request.'}));
    return;
  }

  const chatterService = new ChatterService();
  const chatter = await chatterService.getWhatsappChatter();
  res.sendFile(await chatter.authenticate()); // @todo Handle throw in 3.0.0 version.
}

async function deauth(req, res, next) {
  if (req.body.userId === undefined) {
    res.end(JSON.stringify({error: 'Error. Missing userId arg in the request.'}));
    return;
  }

  const chatterService = new ChatterService();
  const chatter = await chatterService.getWhatsappChatter();
  await chatter.deauthenticate(); // @todo Handle throw in 3.0.0 version.
  res.end();
}

async function sendMessage(req, res, next) {
  if (req.body.userId === undefined) {
    res.end(JSON.stringify({error: 'Error. Missing userId arg in the request.'}));
    return;
  }

  const chatterService = new ChatterService();
  const chatter = await chatterService.getWhatsappChatter();

  await chatter.sendMessage('0687726842');
  res.end();
}

module.exports = {authStatus, auth, deauth, sendMessage};
