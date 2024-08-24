const express = require('express');
const {add, jobs} = require("../controllers/queue.controller");
const router = express.Router();

router.post('/add', add);
router.get('/jobs', jobs);

module.exports = router