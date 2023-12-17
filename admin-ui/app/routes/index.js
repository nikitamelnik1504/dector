const express = require('express');
const app = express();

const processingRoute = require('./processing.route');
const clientsRoute = require('./clients.route');

app.use('/processing', processingRoute)
app.use('/clients', clientsRoute)

module.exports = app;
