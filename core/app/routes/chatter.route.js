const express = require('express');
const {authStatus, auth, deauth, chatMessage, sendMessage} = require("../controllers/chatter.controller");
const router = express.Router();

// @todo Pass /whatsapp/ as request arg to the controller in 3.0.0 version.
// @todo Implement /auth/status in 3.0.0 version.
router.get('/whatsapp/authStatus', authStatus);
router.post('/whatsapp/auth', auth);
// @todo Implement /auth/reset in 3.0.0 version.
router.post('/whatsapp/deauth', deauth);
// @todo Implement /settings/message in 3.0.0 version.
router.get('/whatsapp/chatMessage', chatMessage);
router.post('/whatsapp/chatMessage', chatMessage);
// @todo Implement /message/send in 3.0.0 version.
router.post('/whatsapp/sendMessage', sendMessage);

module.exports = router
