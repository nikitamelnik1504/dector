const JobsService = require('../framework/core/JobsService');

async function addJob(req, res, next) {
  if (req.body.userId === undefined) {
    res.json({error: 'Error. Missing userId arg in the request.'});
    return;
  }

  const jobsService = new JobsService();
  jobsService.addAutoRiaWhatsappTarasJob(+req.body.userId, req.body.config);
  res.end();
}

async function jobsList(req, res, next) {
  if (req.query.userId === undefined) {
    res.json({error: 'Error. Missing userId arg in the request.'});
    return;
  }

  const jobsService = new JobsService();
  res.json(await jobsService.getJobs(+req.query.userId));
}

module.exports = {addJob, jobsList}