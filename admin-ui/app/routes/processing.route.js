const express = require('express');
const router = express.Router();
const { getFileData, setFileData } = require('../utils/file.util');
const processingController = require('../controllers/processing.controller');

let isProcessing = false;

router.get('/', processingController.index);
router.get('/get', processingController.get);
router.post('/add', processingController.add);

module.exports = router
