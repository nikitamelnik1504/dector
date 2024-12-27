const express = require('express');
const {add, queues, sources} = require("../controllers/user.controller");
const router = express.Router();

router.post('/add', add);
router.get('/queues', queues);
router.get('/sources', sources);

module.exports = router