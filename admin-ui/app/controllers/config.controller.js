const {setFileData, getFileData} = require("../utils/file.util");

const SPAMMER_HOST = 'http://spammer:3000';
let configMessage;

async function index(req, res, next) {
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
}

async function get(req, res, next) {
  getFileData(require.main.path + '/db/config.json',  (json) => {
    res.end(json)
  });
}

async function auth(req, res, next) {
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
      configMessage = data.message;
      setFileData(require.main.path + '/db/message.json', data.message);
    }

    setFileData(require.main.path + '/db/config.json', {'auth': true});
    res.statusCode = 200;
    res.end(JSON.stringify(true));
  });
}

async function authQr(req, res, next) {
  const authQrCode = await fetch(SPAMMER_HOST + '/whatsapp/auth', {
    method: 'POST',
  });

  // if (await authQrCode) {
  //   res.statusCode = 200;
  //   res.end(JSON.stringify(true));
  //   setFileData(require.main.path + '/db/config.json', {'auth': true});
  // } else {
  //   res.statusCode = 500;
  //   res.end(JSON.stringify(false));
  //   setFileData(require.main.path + '/db/config.json', {'auth': false});
  // }
}

async function message(req, res, next) {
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
}

module.exports = {
  index,
  get,
  auth,
  authQr,
  message
}