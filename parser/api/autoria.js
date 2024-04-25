const express = require('express');
const router = express.Router();
const AutoriaService = require("../services/autoriaService");

const autoriaService = new AutoriaService();

router.post('/parseSearch', (req, res) => {
  autoriaService.parseSearch(req.body).then(result => res.end(JSON.stringify(result)));
});

module.exports = router
