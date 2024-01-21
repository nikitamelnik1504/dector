const {setFileData, getFileData} = require("../utils/file.util");

const SPAMMER_HOST = 'http://spammer:3000';

async function index(req, res, next) {
  res.render('clients');

  const interested_clients = await fetch(SPAMMER_HOST + '/whatsapp/checkInterestedStatus').then(
    result => result.json()
  );

  if (interested_clients) {
    getFileData(require.main.path + '/db/clients.json', (json) => {
      const data = JSON.parse(json);

      for (const interested_client of interested_clients) {
        data.forEach(el => {
          const number = el.clients.find(filter => filter.number === interested_client.number);

          if (number) {
            number.interested = 'Yes';
            number.message_from = interested_client.message;
          }
        });
      }

      setFileData(require.main.path + '/db/clients.json', data);
    });
  }
}

module.exports = {
  index,
}
