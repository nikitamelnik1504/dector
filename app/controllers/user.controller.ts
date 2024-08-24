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

module.exports = { add };
