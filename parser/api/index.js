const express = require('express');
const app = express();

const autoriaRoute = require('./autoria');

app.use('/autoria', autoriaRoute)

module.exports = app;
