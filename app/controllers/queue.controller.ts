import Queue from "../framework2/core/Queue";

async function add(req: any, res: any, next: any) {
  const {framework} = await require("../../app");

  if (req.body.userId === undefined) {
    res.json({error: "User id is required"});
    return;
  }

  res.json({queueId: await framework.queueManager.add(new Queue())});
}

async function jobs(req: any, res: any, next: any) {
  const { framework, userManager } = await require("../../app");

  if (req.query.userId === undefined || req.query.queueId === undefined) {
    res.json({error: 'Error. Missing userId arg in the request.'});
    return;
  }

  const queue = framework.queueManager.get(req.query.queueId);
  const jobs = queue.jobs;

  const response_body = [];
  for (const job of jobs) {
    response_body.push({
      id: job.id,
      title: job.title,
      status: job.status,
      createDate: ''
    });
  }

  res.json(response_body);
}

module.exports = {add, jobs}