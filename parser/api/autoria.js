const express = require('express');
const router = express.Router();
const AutoriaService = require("../services/autoriaService");

const autoriaService = new AutoriaService();

router.get('/parseSearch', (req, res) => {
  // @TODO Add `el` arg from `req` var.
  autoriaService.parseSearch();
  res.send('It should be `parseSearch` js method.')
})

module.exports = router
