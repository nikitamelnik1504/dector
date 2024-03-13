const EmulatorService = require('../services/emulator.service');

const emulatorService = new EmulatorService();

async function status(req, res, next) {
  const emulator = emulatorService.getAndroidEmulator();
  res.end(JSON.stringify({status: await emulator.getBootStatus()}));
}

async function screenshot(req, res, next){
  const emulator = emulatorService.getAndroidEmulator();
  const screenshot = await emulator.getScreenshot();

  if (!screenshot) {
    res.end(JSON.stringify({error: 'Emulator error'}))
  } else {
    res.sendFile(screenshot);
  }
}

module.exports = {status, screenshot};
