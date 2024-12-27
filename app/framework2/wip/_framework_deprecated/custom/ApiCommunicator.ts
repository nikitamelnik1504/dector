import AutoriaParserApi from "./AutoriaParserApi";

const fs = require("fs").promises;
const DECTOR_FILE = require.main?.path + '/db/dector.json';

class ApiCommunicator {

  userId;

  constructor(userId: number) {
    this.userId = userId;
  }

  async getApi() {
    const servers = JSON.parse(await fs.readFile(DECTOR_FILE, {encoding: 'utf-8'})).parser.servers;
    // @todo Match server with userId in 3.0.0.
    return new AutoriaParserApi({host: servers[0].host, port: servers[0].port});
  }

}

export default ApiCommunicator;