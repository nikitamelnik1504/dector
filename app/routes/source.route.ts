const express = require('express');
const {get} = require('../controllers/source.controller');
const router = express.Router();

router.get('/get', get);

module.exports = router;