const express = require('express');
const router = express.Router();
const {getFileData} = require('../utils/file.util');

router.get('/:id', async (req, res) => {
  const id = parseInt(req.params.id);

  getFileData(require.main.path + '/db/clients.json', async (json) => {
    const data = JSON.parse(json);
    const client = data.map(el => el.clients.find(filter => filter.id === id));
    res.render('client', client[0]);
  });
});

module.exports = router
