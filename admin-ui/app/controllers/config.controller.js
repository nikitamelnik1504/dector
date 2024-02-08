const {setFileData} = require("../utils/file.util");

const ANDROID_SERVER_HOST = 'http://android-server:3000';

async function index(req, res, next) {
  res.render('config');
  // @todo Insert /api/getWhatsappAuthStatus call to template.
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
  logout,
}