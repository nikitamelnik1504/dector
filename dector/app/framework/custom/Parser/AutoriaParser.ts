import ApiCommunicator from "../ApiCommunicator";

/**
 * @todo Do we need parser logic in the Parser service? (as it was with the Chatter)
 * @todo For example, puppeteer communicator.
 */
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

export default AutoriaParser;