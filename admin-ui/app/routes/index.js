const path = require("path");
const express = require('express');
const app = express();

const processingRoute = require('./processing.route');
const clientsRoute = require('./clients.route');
const clientRoute = require('./client.route');
const configRoute = require('./config.route');

app.use(express.static(path.join(process.cwd(), 'public')));
app.set('views', path.join(process.cwd(), 'app/views'));
app.set('view engine', 'ejs');

app.get('/', (req, res) => {
  res.render('create-job');
});

app.use('/processing', processingRoute)
app.use('/clients', clientsRoute)
app.use('/client', clientRoute)
app.use('/config', configRoute)

module.exports = app;
