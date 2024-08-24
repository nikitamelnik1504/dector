const express = require('express');
const cors = require('cors')
const { boot } = require('./app/framework2/framework')
const UserManager = require("./app/UserManager");

const routes = require("./app/routes");

module.exports = (async () => {
  const framework = await boot();
  const userManager = await UserManager.initialize();

  const app = express();
  app.use(cors()); // Please use it only for development purposes.
  app.use(express.json());
  app.use('/', routes)
  app.listen(3000, () => {
    console.log('Dector app has been started.');
  });

  return {
    framework,
    userManager,
  }
})();
