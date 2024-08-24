const express = require('express');
const {add} = require("../controllers/user.controller");
const router = express.Router();

router.post('/add', add);

module.exports = router