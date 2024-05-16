const ChatterService = require('../framework/core/ChatterService');
const ChatterError = require('../framework/core/ChatterError');

async function authStatus(req, res, next) {
  if (req.query.userId === undefined) {
    res.json({error: 'Error. Missing userId arg in the request.'});
    return;
  }

  const chatterService = new ChatterService();
  const chatter = chatterService.getWhatsappChatter(+req.query.userId);

  try {
    res.json({status: await chatter.getAuthorAuthorizationStatus() ? 'authenticated' : 'not authenticated'});
  } catch (error) {
    console.log(error);
    if (error instanceof ChatterError && error.statusCode === 31) {
      res.json({status: 'device_is_busy'});
    }
  }
}

async function auth(req, res, next) {
  if (req.body.userId === undefined) {
    res.json({error: 'Error. Missing userId arg in the request.'});
    return;
  }

  const chatterService = new ChatterService();
  const chatter = await chatterService.getWhatsappChatter(+req.body.userId);

  try {
    res.sendFile(await chatter.authorizeAuthor());
  } catch (error) {
    res.json({error: error.message});
  }
}

async function deauth(req, res, next) {
  if (req.body.userId === undefined) {
    res.json({error: 'Error. Missing userId arg in the request.'});
    return;
  }

  const chatterService = new ChatterService();
  const chatter = await chatterService.getWhatsappChatter(+req.body.userId);
  await chatter.deauthorizeAuthor(); // @todo Handle throw in 3.0.0 version.
  res.end();
}

module.exports = {authStatus, auth, deauth};
