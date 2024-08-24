import Queue from "../framework2/core/Queue";

async function add(req: any, res: any, next: any) {
  const { framework, userManager } = await require("../../app");

  if (req.body.userId === undefined || req.body.queueId === undefined || req.body.name === undefined || req.body.type === undefined || req.body.properties === undefined) {
    res.json({error: 'Error. Missing params'});
    return;
  }

  let job = await framework.jobManager.factory.create({ name: req.body.name, type: req.body.type, properties: req.body.properties});
  job = await framework.jobManager.add(job);

  let queue = await framework.queueManager.get(req.body.queueId);
  queue.jobs.push(job);
  await framework.queueManager.update(queue);

  res.end();
}

async function jobsList(req: any, res: any, next: any) {
  // if (req.query.userId === undefined) {
  //   res.json({error: 'Error. Missing userId arg in the request.'});
  //   return;
  // }
  //
  // if (userManager.get(req.body.userId) === null) {
  //   res.json({error: 'Error. Provided user is not exist.'});
  //   return;
  // }
  //
  // res.json(await jobsService.getJobs(+req.query.userId));
  res.json();
}

module.exports = {add, jobsList}