import Queue from "../framework2/core/Queue";

async function add(req: any, res: any, next: any) {
  const {framework} = await require("../../app");

  if (req.body.userId === undefined) {
    res.json({error: "User id is required"});
    return;
  }

  res.json({queueId: await framework.queueManager.add(new Queue())});
}

module.exports = {add}