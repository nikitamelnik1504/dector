/**
 * @todo Do we need parser logic in the Parser service? (as it was with the Chatter)
 * @todo For example, puppeteer communicator.
 */

class ParserService {
  getAutoriaParser(userId: number) {
    return new AutoriaParser(userId);
  }
}

class ApiCommunicator {

  static servers = [
    {
      host: 'parser', // @todo Move to the env file.
      userId: 0
    }
  ];

  userId;

  constructor(userId: number) {
    this.userId = userId;
  }

  getApi() {
    // @todo Match server from ApiCommunicator.servers.
    return new AutoriaParserApi({host: ApiCommunicator.servers[0].host});
  }

}

class AutoriaParserApi {

  host;

  constructor(settings: {host: string}) {
    this.host = settings.host;
  }

  /**
   * @todo Replace by proper name.
   */
  async parseSearch(data: unknown) {
    try {
      await fetch('http://' + this.host + '/autoria/parseSearch', {
        method: 'POST',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      })
    } catch (error) {
      console.log(`Error executing the request: ${error}`);
    }

  }

}

class AutoriaParser {

  apiCommunicator;

  constructor(userId: number) {
    this.apiCommunicator = new ApiCommunicator(userId);
  }

  async getSellersPhoneNumbers(data: unknown) {
    const api = this.apiCommunicator.getApi();
    const response =  api.parseSearch(data);
  }

}

module.exports = ParserService;