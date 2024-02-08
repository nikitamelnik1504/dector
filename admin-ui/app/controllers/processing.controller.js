const ProcessingService = require('../services/processing.service')

async function index(req, res, next) {
  res.render('processing');
}

async function add(req, res, next) {
  let data = '';

  req.on('data', (chunk) => {
    data += chunk;
  });

  req.on('end', () => {
    new ProcessingService().start(data);
    res.statusCode = 200;
    res.end(JSON.stringify(true));
    // let isAppiumStarted = false;
  })
}

module.exports = {
  index,
  add
}