const express = require('express');

const app = express();

const routes = require('./app/routes');
app.use('/', routes)

app.listen(3000, () => {
  console.log('Admin UI node app has been started.');
});

// app.get('/screenshot', (req, res) => {
//   executeADBCommand(`exec-out screencap -p > ./public/screenshotStep.png`);
//   new Promise((resolve) => setTimeout(resolve, 5000));
//   res.render('screenshot');
// });

// app.get('/login', (req, res) => {
//   res.render('login');
// })
