const express = require('express');
const router = express.Router();
const processingController = require('../controllers/processing.controller');

router.get('/', processingController.index);

module.exports = router
