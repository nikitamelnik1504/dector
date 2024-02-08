const express = require('express');
const router = express.Router();
const configController = require('../controllers/config.controller');

router.get('/', configController.index);

router.post('/message', configController.message);

router.get('/logout', configController.logout);

module.exports = router
