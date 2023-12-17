const express = require('express');
const router = express.Router();
const { getFileData, setFileData } = require('../utils/file.util');

const SPAMMER_HOST = 'http://spammer:3000';

router.get('/', async (req, res) => {
  res.render('clients');

  // const interested = fetch(SPAMMER_HOST + '/whatsapp/checkInterestedStatus');

  // if (interested) {
  //     getFileData('./db/clients.json', (json) => {
  //         const data = JSON.parse(json);

  //         for (const interes of interested) {
  //             data.forEach(el => {
  //                 const number = el.clients.find(filter => filter.number === interes.number);
  //                 if (number) {
  //                     number.interested = 'Yes';
  //                     number.message_from = interes.message;
  //                 }
  //             });
  //         }
  //         setFileData('./db/clients.json', data);
  //     });
  // }
});

router.get('/delete', async (req, res) => {
  getFileData(require.main.path + '/db/clients.json', async (json) => {
    const data = JSON.parse(json);
    for (el of data) {
      if (el.status === 'complete') {
        delete el;
      }
    }
    console.log(data);
  });
});

module.exports = router
