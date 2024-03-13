const express = require('express');
const router = express.Router();
const {status} = require('../controllers/emulator.controller');

router.get('/status', status);

module.exports = router
