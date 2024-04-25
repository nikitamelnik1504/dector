const express = require('express');
const app = express();

const emulatorRoute = require('./emulator.route');
const chatterRoute = require('./chatter.route');
const jobsRoute = require('./jobs.route');

app.use('/api/emulator', emulatorRoute);
app.use('/api/chatter', chatterRoute);
app.use('/api/jobs', jobsRoute);

module.exports = app;
