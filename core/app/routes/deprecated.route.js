const express = require('express');
const router = express.Router();
const { getFileData, setFileData } = require('../utils/file.util');

router.get('/client/:id', async (req, res) => {
  const id = parseInt(req.params.id);

  getFileData(require.main.path + '/db/clients.json', async (json) => {
    const data = JSON.parse(json);
    const client = data.map(el => el.clients.find(filter => filter.id === id));
    res.render('client', client[0]);
  });
});

router.get('/clients/delete', async (req, res) => {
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
