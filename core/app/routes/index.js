const express = require('express');
const app = express();

const emulatorRoute = require('./emulator.route');

app.use('/api/emulator', emulatorRoute);

module.exports = app;
