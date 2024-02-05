const express = require('express');
const router = express.Router();
const createJobController = require('../controllers/create-job.controller');

router.get('/', createJobController.index);

module.exports = router
