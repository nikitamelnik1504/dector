const express = require('express');
const app = express();

const processingRoute = require('./processing.route');
const clientsRoute = require('./clients.route');
const configRoute = require('./config.route');

app.use('/processing', processingRoute)
app.use('/clients', clientsRoute)
app.use('/config', configRoute)

module.exports = app;
