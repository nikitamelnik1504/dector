const express = require('express');
const util = require('util');
const {spawn} = require('child_process');
const exec = util.promisify(require('child_process').exec);

const app = express();
const port = 3000;

class Core {

  async emulatorStatus() {
    let status;

    try {
      const {stdout} = await exec('adb shell getprop sys.boot_completed');
      status = stdout.trim();
    } catch (error) {
      status = error.stderr.trim();
    }

    switch (status) {
      case "":
        return 'starting';
      case "1":
        return 'running';
      case 'adb: device offline':
        return 'off';
      case 'adb: no devices/emulators found':
        return 'off';
      default:
        return 'unknown_status';
    }
  }

}

const CoreService = new Core();

app.get('/whatsapp/resetData', async (req, res) => {
  await spawn('adb', ['shell', 'pm', 'clear', 'com.whatsapp']);
  res.send(JSON.stringify('Data reset successful.'));
});

app.get('/status', async (req, res) => {
  res.send(JSON.stringify({status: await CoreService.emulatorStatus()}));
})

app.listen(port, () => {
  console.log(`Android Server API is running on ${port} port.`);
});

module.exports = app;
