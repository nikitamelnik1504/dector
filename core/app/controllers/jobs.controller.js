const JobsService = require('../services/jobs.service');

async function addJob(req, res, next) {
  if (req.body.userId === undefined) {
    res.json({error: 'Error. Missing userId arg in the request.'});
    return;
  }

  const jobsService = new JobsService();
  jobsService.addAutoRiaWhatsappTarasJob(+req.body.userId, req.body.config);
  res.end();
}

module.exports = {addJob}