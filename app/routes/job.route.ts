const express = require('express');
const {add, types, properties} = require("../controllers/job.controller");
const router = express.Router();

router.post('/add', add);
router.get('/types', types);
router.get('/properties', properties);

module.exports = router