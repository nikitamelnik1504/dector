const express = require('express');
const {add, jobsList} = require("../controllers/job.controller");
const router = express.Router();

router.post('/add', add);
router.get('/list', jobsList);

module.exports = router