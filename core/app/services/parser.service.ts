/**
 * @todo Do we need parser logic in the Parser service? (as it was with the Chatter)
 * @todo For example, puppeteer communicator.
 */
const fs = require("fs").promises;
import { fetch, Agent } from 'undici'
const DECTOR_FILE = require.main?.path + '/db/dector.json';

class ParserService {
  getAutoriaParser(userId: number) {
    return new AutoriaParser(userId);
  }
}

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

class AutoriaParserApi {

  host;
  port;

  constructor(settings: {host: string, port: number}) {
    this.host = settings.host;
    this.port = settings.port;
  }

  /**
   * @todo Replace by proper name.
   */
  async parseSearch(data: unknown) {
    let response;
    try {
      response = await fetch('http://' + this.host + ':' + this.port + '/autoria/parseSearch', {
        method: 'POST',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        },
        dispatcher: new Agent({
          headersTimeout: 3600e3
        }),
        body: JSON.stringify(data)
      })
    } catch (error) {
      console.error(error); // @todo Replace with throw in 3.0.0 version.
    }

    return await response?.json();
  }

}

class AutoriaParser {

  apiCommunicator;

  constructor(userId: number) {
    this.apiCommunicator = new ApiCommunicator(userId);
  }

  async getSellersPhoneNumbers(data: unknown) {
    const api = await this.apiCommunicator.getApi();
    return await api.parseSearch(data);
  }

}

module.exports = ParserService;
