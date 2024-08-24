import { fetch, Agent } from 'undici'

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
      throw error;
    }

    return await response?.json();
  }

}

export default AutoriaParserApi;