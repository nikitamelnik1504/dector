const express = require('express');
const {getRemote} = require("../services/whatsappService");
const router = express.Router();

router.get('/test', (req, res) => {
  getRemote();
  res.send('It works!')
})

module.exports = router
