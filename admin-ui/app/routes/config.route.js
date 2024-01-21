const express = require('express');
const router = express.Router();
const {setFileData} = require('../utils/file.util');
const {spawn} = require("child_process");
const configController = require('../controllers/config.controller');

router.get('/', configController.index);

router.get('/get', configController.get);

router.get('/auth/qr', configController.authQr);

router.get('/auth/qr/image', configController.authQrImage);

router.post('/message', configController.message);

router.get('/logout', configController.logout);

module.exports = router
