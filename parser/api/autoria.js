const express = require('express');
const router = express.Router();
const AutoriaService = require("../services/autoriaService");

const autoriaService = new AutoriaService();

router.post('/parseSearch', (req, res) => {
  autoriaService.parseSearch(req.body);
  res.send('It should be `parseSearch` js method.')
})

module.exports = router
