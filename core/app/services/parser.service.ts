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

  static servers = [];

  userId;

  constructor(userId) {
    this.userId = userId;
  }

  getApiAgent() {
    // @todo Match server from PuppeteerCommunicator.servers.
    return new AutoriaApiAgent({host: undefined});
  }

}

class AutoriaApiAgent {
}

class AutoriaParser {

  apiCommunicator;

  constructor(userId) {
    this.apiCommunicator = new ApiCommunicator(userId);
  }

  getSellersPhoneNumbers(data) {
  }

}

module.exports = ParserService;