const express = require('express');
const {addJob, jobsList} = require("../controllers/jobs.controller");
const router = express.Router();

router.post('/add', addJob);
router.get('/list', jobsList);

module.exports = router