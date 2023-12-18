const express = require('express');
const router = express.Router();
const {setFileData} = require('../utils/file.util');
const {spawn} = require("child_process");

const SPAMMER_HOST = 'http://spammer:3000';

let message;

router.get('/', async (req, res) => {
  res.render('config');

  // if (!isProcessing) {
  //     isProcessing = true;
  //     const check = await checkAuth(driver);
  //     isProcessing = false;

  //     const data = {
  //         'auth': check
  //     }

  //     setFileData('./db/config.json', data);
  // }

});

router.post('/auth', (req, res) => {
  let json = '';

  req.on('data', (chunk) => {
    json += chunk;
  });

  req.on('end', () => {
    const data = JSON.parse(json);

    if (data.message === null) {
      if (data.code === null) {
        // auth(driver, data.number);
        fetch(SPAMMER_HOST + '/whatsapp/auth', {
          method: 'POST',
          headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            number: data.number
          })
        });
      } else {
        authNextStep(driver, data.bot_name, data.code);
      }
    } else {
      message = data.message;
      setFileData(require.main.path + '/db/message.json', data.message);
    }

    setFileData(require.main.path + '/db/config.json', {'auth': true});
    res.statusCode = 200;
    res.end(JSON.stringify(true));
  });
});

router.get('/auth/qr', async (req, res) => {
  const authQrCode = await auth(driver);

  if (await authQrCode) {
    res.statusCode = 200;
    res.end(JSON.stringify(true));
    setFileData(require.main.path + '/db/config.json', {'auth': true});
  } else {
    res.statusCode = 500;
    res.end(JSON.stringify(false));
    setFileData(require.main.path + '/db/config.json', {'auth': false});
  }
});

router.post('/message', (req, res) => {
  let json = '';
  req.on('data', (chunk) => {
    json += chunk;
  });

  req.on('end', () => {
    const data = JSON.parse(json);
    console.log(data.message);
    setFileData(require.main.path + '/db/message.json', data.message);
    res.statusCode = 200;
    res.end(JSON.stringify(true));
  })
})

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
