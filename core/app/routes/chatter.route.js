const express = require('express');
const {authStatus, auth} = require("../controllers/chatter.controller");
const router = express.Router();

// @deprecated /whatsapp/ will be passed as request arg to the controller in 3.0.0 version.
router.get('/whatsapp/authStatus', authStatus);
router.post('/whatsapp/auth', auth);

module.exports = router
