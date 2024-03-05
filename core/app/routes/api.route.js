const express = require('express');
const router = express.Router();

const apiController = require('../controllers/api.controller')

router.get('/getWhatsappAuthStatus', apiController.getWhatsappAuthStatus);
router.get('/getWhatsappSpamMessage', apiController.getWhatsappSpamMessage);
router.get('/getEmulatorStatus', apiController.getEmulatorStatus);
router.get('/getEmulatorScreenshot', apiController.getEmulatorScreenshot);
router.get('/loadInterestedStatusOfParsedClientsFromAutoria', apiController.loadInterestedStatusOfParsedClientsFromAutoria); // @todo Convert to POST.
router.get('/config/get', apiController.loadConfig);
router.get('/config/auth/qr', apiController.runWhatsappAuthByQr);
router.get('/config/auth/qr/image', apiController.getWhatsappAuthQrImage);
router.post('/config/message', apiController.setWhatsappSpamMessage);
router.get('/config/logout', apiController.logoutFromWhatsapp);
router.get('/processing/get', apiController.loadProcessQueueList);
router.post('/processing/add', apiController.addParseJobToProcessQueue);

module.exports = router