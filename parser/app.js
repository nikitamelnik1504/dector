const express = require('express');

const app = express();

app.use(express.json());

const api = require('./api');
app.use('/', api)

app.listen(3000, () => {
  console.log('Listening http://localhost:3000');
})

module.exports = app;
