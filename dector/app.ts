const express = require('express');
const cors = require('cors')

const JobsService = require("./app/framework/core/JobsService");

const routes = require("./app/routes");

let jobsService;

(async () => {
  const app = express();

  app.use(cors()); // Please use it only for development purposes.
  app.use(express.json());
  app.use('/', routes)

  jobsService = await JobsService.initialize();

  app.listen(3000, () => {
    console.log('Core node app has been started.');
  });

})();

module.exports = {jobsService}