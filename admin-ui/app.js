const express = require('express');
const path = require("path");

const app = express();

app.use(express.static(path.join(process.cwd(), 'public')));
app.set('views', path.join(process.cwd(), 'views'));
app.set('view engine', 'ejs');

app.get('/', (req, res, next) => {
  res.render('create-job');
})

app.get('/processing', (req, res, next) => {
  res.render('processing')
})

// app.get('/clients', (req, res, next) => {
//   res.render('clients')
//   @todo Insert /api/loadInterestedStatusOfParsedClientsFromAutoria call to template.
// })

app.get('/config', (req, res, next) => {
  res.render('config')
})

// app.get('/login', (req, res) => {
//   res.render('login');
// })

app.listen(3000, () => {
  console.log('Admin UI node app has been started.');
});
