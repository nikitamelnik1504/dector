const express = require('express');
const router = express.Router();
const { parseSearch } = require('../services/autoriaService')

router.get('/parseSearch', (req, res) => {
  // @TODO Add `el` arg from `req` var.
  parseSearch();
  res.send('It should be `parseSearch` js method.')
})

module.exports = router
