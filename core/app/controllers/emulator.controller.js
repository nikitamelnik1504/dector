const EmulatorService = require('../services/emulator.service');

async function status(req, res, next) {
  const emulatorService = new EmulatorService();
  const emulator = emulatorService.getEmulator();
  res.end(JSON.stringify({status: await emulator.getBootStatus()}));
}

async function screenshot(req, res, next){
  const emulatorService = new EmulatorService();
  const emulator = emulatorService.getEmulator();
  const screenshot = await emulator.getScreenshot();

  if (!screenshot) {
    res.end(JSON.stringify({error: 'Emulator error'}))
  } else {
    res.sendFile(screenshot);
  }
}

module.exports = {status, screenshot};
