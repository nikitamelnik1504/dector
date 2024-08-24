const express = require('express');
const app = express();

// const emulatorRoute = require('./emulator.route');
// const chatterRoute = require('./chatter.route');
// const systemRoute = require('./system.route');
// app.use('/api/emulator', emulatorRoute);
// app.use('/api/chatter', chatterRoute);

app.use('/user', require('./user.route'));
app.use('/queue', require('./queue.route'));
app.use('/job', require('./job.route'));

// app.use('/api/system', systemRoute);

module.exports = app;
