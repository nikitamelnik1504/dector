const express = require('express');
const {authStatus, auth, deauth, chatMessage} = require("../controllers/chatter.controller");
const router = express.Router();

// @todo Pass /whatsapp/ as request arg to the controller in 3.0.0 version.
router.get('/whatsapp/authStatus', authStatus);
router.post('/whatsapp/auth', auth);
router.post('/whatsapp/deauth', deauth);
router.get('/whatsapp/chatMessage', chatMessage);
router.post('/whatsapp/chatMessage', chatMessage);

module.exports = router
