const path = require("path");
const express = require('express');
const app = express();

const apiRoute = require('./api.route');
const indexRoute = require('./index.route');
const processingRoute = require('./processing.route');
const clientsRoute = require('./clients.route');
const clientRoute = require('./client.route');
const configRoute = require('./config.route');

app.use(express.static(path.join(process.cwd(), 'public')));
app.set('views', path.join(process.cwd(), 'app/views'));
app.set('view engine', 'ejs');

app.use('/', indexRoute);
app.use('/api', apiRoute)
app.use('/processing', processingRoute)
app.use('/clients', clientsRoute)
app.use('/client', clientRoute)
app.use('/config', configRoute)

module.exports = app;
