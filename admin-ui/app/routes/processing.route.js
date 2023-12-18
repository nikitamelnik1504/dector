const express = require('express');
const router = express.Router();
const fs = require('fs');
const { getFileData, setFileData } = require('../utils/file.util');
const processingController = require('../controllers/processing.controller');

const processing_path = require.main.path + '/db/processing.json';
let isProcessing = false;

router.get('/', (req, res) => {
  res.render('processing');
});

router.get('/get', (req, res) => {
  fs.readFile(processing_path, 'utf8', (err, processing_data) => {
    res.json(processing_data);
  });
});

router.post('/add', processingController.add);

module.exports = router
