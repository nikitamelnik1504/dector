/**
 * @todo Do we need parser logic in the Parser service? (as it was with the Chatter)
 * @todo For example, puppeteer communicator.
 */

class ParserService {
  getAutoriaParser(userId) {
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

  constructor(userId) {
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

}

class AutoriaParser {

  apiCommunicator;

  constructor(userId) {
    this.apiCommunicator = new ApiCommunicator(userId);
  }

  async getSellersPhoneNumbers(data) {
    const api = this.apiCommunicator.getApi();
  }

}

module.exports = ParserService;