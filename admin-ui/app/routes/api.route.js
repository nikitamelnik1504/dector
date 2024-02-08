const express = require('express');
const router = express.Router();

const apiController = require('../controllers/api.controller')

router.get('/getWhatsappAuthStatus', apiController.getWhatsappAuthStatus);
router.get('/loadInterestedStatusOfParsedClientsFromAutoria', apiController.loadInterestedStatusOfParsedClientsFromAutoria); // @todo Convert to POST.
router.get('/config/get', apiController.loadConfig);

module.exports = router