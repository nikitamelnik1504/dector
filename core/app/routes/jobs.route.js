const express = require('express');
const {addJob} = require("../controllers/jobs.controller");
const router = express.Router();

router.post('/add', addJob);

module.exports = router