const express = require('express');
const app = express();

app.use('/user', require('./user.route'));
app.use('/queue', require('./queue.route'));
app.use('/job', require('./job.route'));
app.use('/source', require('./source.route'));
// app.use('/api/system', require('./system.route'));

module.exports = app;
