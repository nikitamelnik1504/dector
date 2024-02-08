const express = require('express');
const router = express.Router();
const configController = require('../controllers/config.controller');

router.get('/', configController.index);

module.exports = router
