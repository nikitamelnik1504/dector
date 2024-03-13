const EmulatorService = require('../services/emulator.service');

const emulatorService = new EmulatorService();

async function status(req, res, next) {
  const emulator = emulatorService.getAndroidEmulator();
  res.end(JSON.stringify({status: await emulator.getBootStatus()}));
}

async function screenshot(req, res, next){
  const emulator = emulatorService.getAndroidEmulator();
  res.sendFile(await emulator.getScreenshot());
}

module.exports = {status};
