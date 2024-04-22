const express = require('express');
const cors = require('cors')
const JobsService = require("./app/services/jobs.service");

const app = express();

// app.use(cors()); // Please use it only for development purposes.
app.use(express.json());

const routes = require('./app/routes');
app.use('/', routes)

const jobsService = await JobsService.initialize();

app.listen(3000, () => {
  console.log('Core node app has been started.');
});

module.exports = {jobsService}