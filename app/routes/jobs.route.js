const express = require('express');
const { addJob, jobsList, downloadParsedNumbers } = require("../controllers/jobs.controller");

const router = express.Router();

router.post('/add', addJob);
router.get('/list', jobsList);
router.get('/download-parsed-numbers/:jobId/:format', downloadParsedNumbers);

module.exports = router;
