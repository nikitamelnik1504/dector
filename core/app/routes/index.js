const express = require('express');
const app = express();

const apiRoute = require('./api.route');

app.use('/api', apiRoute)

module.exports = app;
