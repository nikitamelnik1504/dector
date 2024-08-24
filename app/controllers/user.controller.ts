async function add(req: any, res: any, next: any) {
  const { userManager } = await require("../../app");

  if (req.body.firstName === undefined) {
    res.json({error: "First name is required"});
    return;
  }

  if (req.body.lastName === undefined) {
    res.json({error: "Last name is required"});
    return;
  }

  await userManager.create(req.body.firstName, req.body.lastName);

  res.json();
}

async function queues(req: any, res: any, next: any) {
  const {framework, userManager} = await require("../../app");

  if (req.query.userId === undefined) {
    res.json({error: "User id is required"});
    return;
  }

  res.json(await userManager.getQueues(req.query.userId));
}

async function sources(req: any, res: any, next: any) {
  const {framework, userManager} = await require("../../app");

  if (req.query.userId === undefined) {
    res.json({error: "User id is required"});
    return;
  }

  res.json(await userManager.getSources(req.query.userId));
}

module.exports = { add, queues, sources };
