const {setFileData, getFileData} = require("../utils/file.util");

const SPAMMER_HOST = 'http://spammer:3000';
const ANDROID_SERVER_HOST = 'http://android-server:3000';

async function index(req, res, next) {
  res.render('config');
  // @todo Insert /api/getWhatsappAuthStatus call to template.
}

async function get(req, res, next) {
  getFileData(require.main.path + '/db/config.json', (json) => {
    res.end(json)
  });
}

async function authQr(req, res, next) {
  const authQrCode = await fetch(SPAMMER_HOST + '/whatsapp/auth', {
    method: 'POST',
  });

  if (await authQrCode) {
    res.statusCode = 200;
    res.end(JSON.stringify(true));
    setFileData(require.main.path + '/db/config.json', {'auth': true});
  } else {
    res.statusCode = 500;
    res.end(JSON.stringify(false));
    setFileData(require.main.path + '/db/config.json', {'auth': false});
  }
}

async function authQrImage(req, res, next) {
  res.sendFile(require.main.path + '/db/qr.png');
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

async function logout(req, res) {
  await fetch(ANDROID_SERVER_HOST + '/whatsapp/resetData')
    .then(result => result.json())
    .then(data => console.log(data));

  const data = {
    'auth': false
  }

  setFileData(require.main.path + '/db/config.json', data);
}

module.exports = {
  index,
  get,
  authQr,
  authQrImage,
  message,
  logout,
}