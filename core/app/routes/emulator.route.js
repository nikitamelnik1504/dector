const express = require('express');
const router = express.Router();
const {status, screenshot} = require('../controllers/emulator.controller');

router.get('/status', status);
router.get('/screenshot', screenshot);

module.exports = router
