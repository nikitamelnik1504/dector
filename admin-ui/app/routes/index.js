const express = require('express');
const app = express();

const processingRoute = require('./processing.route');

app.use('/processing', processingRoute)

module.exports = app;
