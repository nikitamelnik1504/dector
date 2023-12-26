const fs = require('fs');

const ProcessingService = require('../services/processing.service')

const processing_path = require.main.path + '/db/processing.json';

async function index(req, res, next) {
  res.render('processing');
}

async function get(req, res, next) {
  fs.readFile(processing_path, 'utf8', (err, processing_data) => {
    res.json(processing_data);
  });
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
  get,
  add
}