async function types(req: any, res: any, next: any) {
  const { framework, userManager } = await require("../../app");

  if (req.query.userId === undefined) {
    res.json({error: 'Error. Missing params'});
    return;
  }

  const jobTypes = framework.jobManager.factory.getTypes();
  const response: Array<Record<any, any>> = [];
  for (const jobTypeId in jobTypes) {
    response.push({
      id: jobTypeId,
      // @ts-ignore
      name: (new jobTypes[jobTypeId]()).name,
    })
  }

  res.json(response);
}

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

async function properties(req: any, res: any, next: any) {
  const { framework, userManager } = await require("../../app");

  if (req.query.userId === undefined) {
    res.json({error: 'Error. Missing params'});
    return;
  }

  res.json(await framework.jobManager.getProperties(req.query.type));
}

module.exports = {add, types, properties}