const express = require('express');
const router = express.Router();
const {setFileData} = require('../utils/file.util');
const {spawn} = require("child_process");
const configController = require('../controllers/config.controller');

router.get('/', configController.index);

router.get('/get', configController.get);

router.get('/auth/qr', configController.authQr);

router.get('/auth/qr/image', configController.authQrImage);

router.post('/message', configController.message)

// router.get('/check', async (req, res) => {
//     const check = await checkAuth(driver);

//     res.statusCode = 200;
//     res.end(JSON.stringify(check));
// })

router.get('/logout', async (req, res) => {
  await spawn('docker', ['exec', '--privileged', 'appium-android-server', 'adb', 'shell', 'pm', 'clear', 'com.whatsapp']);
  const data = {
    'auth': false
  }
  setFileData(require.main.path + '/db/config.json', data);
});

module.exports = router
