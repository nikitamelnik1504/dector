const JobsService = require('../services/jobs.service');

async function addJob(req, res, next) {
  const jobsService = new JobsService();
  jobsService.addAutoRiaWhatsappTarasJob(req.body.userId, req.body.config);
  res.end();
}

module.exports = {addJob}