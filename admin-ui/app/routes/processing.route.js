const express = require('express');
const router = express.Router();
const processingController = require('../controllers/processing.controller');

router.get('/', processingController.index);
router.post('/add', processingController.add);

module.exports = router
