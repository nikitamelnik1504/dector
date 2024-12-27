const ChatterService = require('../framework/core/ChatterService');

async function status(req, res, next) {
  if (req.query.userId === undefined) {
    res.json({error: 'Error. Missing userId arg in the request.'});
    return;
  }

  const chatterService = new ChatterService();
  const androidCommunicator = (await chatterService.getWhatsappChatter(+req.query.userId)).androidCommunicator;
  res.json({status: await (await androidCommunicator.startDeviceAgent()).getBootStatus()});
}

async function screenshot(req, res, next){
  if (req.query.userId === undefined) {
    res.json({error: 'Error. Missing userId arg in the request.'});
    return;
  }

  const chatterService = new ChatterService();
  const androidCommunicator = (await chatterService.getWhatsappChatter(+req.query.userId)).androidCommunicator;
  const screenshot = await (await androidCommunicator.startDeviceAgent()).getScreenshot();

  if (!screenshot) {
    res.json({error: 'Emulator error'});
  } else {
    res.sendFile(screenshot);
  }
}

module.exports = {status, screenshot};
