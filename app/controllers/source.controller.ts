async function get(req: any, res: any, next: any) {
  const {framework} = await require("../../app");

  if (req.query.userId === undefined) {
    res.json({error: "User id is required"});
    return;
  }

  if (req.query.sourceId === undefined) {
    res.json({error: "Source id is required"});
    return;
  }

  res.json(framework.sourceManager.get(req.query.sourceId));
}

module.exports = {
  get
}