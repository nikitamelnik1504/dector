const express = require('express');
const router = express.Router();

const apiController = require('../controllers/api.controller')

router.get('/getWhatsappAuthStatus', apiController.getWhatsappAuthStatus);

module.exports = router