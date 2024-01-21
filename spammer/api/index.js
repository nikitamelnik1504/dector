const express = require('express');
const app = express();

const whatsappRoute = require('./whatsapp');

app.use('/whatsapp', whatsappRoute)

module.exports = app
