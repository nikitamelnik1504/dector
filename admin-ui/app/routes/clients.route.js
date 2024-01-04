const express = require('express');
const router = express.Router();
const { getFileData, setFileData } = require('../utils/file.util');
const clientsController = require('../controllers/clients.controller');

const SPAMMER_HOST = 'http://spammer:3000';

router.get('/', clientsController.index);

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
