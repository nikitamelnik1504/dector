const { ChatterService } = require('../services/chatter.service');

async function status(req, res, next) {
  if (req.body.userId === undefined) {
    res.end(JSON.stringify({error: 'Error. Missing userId arg in the request.'}));
    return;
  }

  const chatterService = new ChatterService();
  const androidCommunicator = (await chatterService.getWhatsappChatter(req.body.userId)).androidCommunicator;
  res.end(JSON.stringify({status: androidCommunicator.startDeviceAgent().getBootStatus()}));
}

async function screenshot(req, res, next){
  const chatterService = new ChatterService();
  const androidCommunicator = (await chatterService.getWhatsappChatter(req.body.userId)).androidCommunicator;
  const screenshot = await androidCommunicator.startDeviceAgent().getScreenshot();

  if (!screenshot) {
    res.end(JSON.stringify({error: 'Emulator error'}))
  } else {
    res.sendFile(screenshot);
  }
}

module.exports = {status, screenshot};
