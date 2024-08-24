const express = require('express');
const {add} = require("../controllers/queue.controller");
const router = express.Router();

router.post('/add', add);

module.exports = router