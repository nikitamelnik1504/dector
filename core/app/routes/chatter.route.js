const express = require('express');
const {authStatus, auth, deauth} = require("../controllers/chatter.controller");
const router = express.Router();

// @deprecated /whatsapp/ will be passed as request arg to the controller in 3.0.0 version.
router.get('/whatsapp/authStatus', authStatus);
router.post('/whatsapp/auth', auth);
router.post('/whatsapp/deauth', deauth);
// router.get('/whatsapp/chatMessage', undefined);
// router.post('/whatsapp/chatMessage', undefined);

module.exports = router
