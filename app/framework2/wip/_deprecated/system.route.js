const express = require('express');
const {getVersion} = require("./system.controller");
const router = express.Router();

router.get('/version', getVersion);

module.exports = router