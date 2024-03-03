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

  async emulatorScreenshot() {
    let file_path = false;

    try {
      await exec('adb exec-out screencap -p > /app/db/screenshot.png');
      file_path = '/app/db/screenshot.png';
    } catch (error) {
      console.error(error);
    }

    return file_path;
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

app.get('/screenshot', async (req, res) => {
  const screenshot_path = await CoreService.emulatorScreenshot();

  if (screenshot_path) {
    res.end(JSON.stringify({screenshot_path}));
  } else {
    res.end(JSON.stringify({error: 'The screenshot couldn\'t be taken due to some issues.'}));
  }
})

app.listen(port, () => {
  console.log(`Android Server API is running on ${port} port.`);
});

module.exports = app;
