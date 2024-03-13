const express = require('express');
const router = express.Router();

const apiController = require('../controllers/api.controller')

// @todo Implement in 2.2.1 version.
// /api/chatter/whatsapp/authStatus [ GET ]
// /api/chatter/whatsapp/auth [ POST ]
// /api/chatter/whatsapp/authQrImage [ GET ]
// /api/chatter/whatsapp/deauth [ POST ]
// /api/chatter/whatsapp/spamMessage [ GET, POST ]
// /api/emulator/status [ GET ]
// /api/emulator/screenshot [ GET ]
// /api/job/loadInterestedStatusOfParsedClientsFromAutoria [ GET ]
// /api/job/add [ POST ]
// /api/job/get [ GET ]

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