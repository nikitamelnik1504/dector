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
      port: 3000,
      userId: 0
    }
  ];

  userId;

  constructor(userId: number) {
    this.userId = userId;
  }

  getApi() {
    // @todo Match server from ApiCommunicator.servers.
    return new AutoriaParserApi({host: ApiCommunicator.servers[0].host, port: ApiCommunicator.servers[0].port});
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
        body: JSON.stringify(data)
      })
    } catch (error) {
      console.log(`Error executing the request: ${error}`);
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
    const api = this.apiCommunicator.getApi();
    return await api.parseSearch(data);
  }

}

module.exports = ParserService;

//     document.querySelectorAll('input').forEach(el => {
//         if (el.getAttribute('type') === 'search' && el.value !== '') {
//             const allAttributesText = 'input' + enumElements(el);
//             const label = 'label' + enumElements(el.nextElementSibling);
//             const obj = {
//                 'value': el.value,
//                 'element': allAttributesText,
//                 'label': label
//             };
//             data.search.push(obj);
//         }
//
//         if (el.getAttribute('type') === 'radio') {
//             if (el.checked) {
//                 const idAttribute = '#' + el.getAttribute('id');
//                 const label = 'label' + enumElements(el.nextElementSibling);
//                 const obj = {
//                     'value': el.value,
//                     'element': idAttribute,
//                     'label': label
//                 };
//                 data.radio.push(obj);
//             }
//         }
//     })
//     document.querySelectorAll('select').forEach(el => {
//         if (el.value > 0) {
//             const allAttributesText = 'select' + enumElements(el);
//             const obj = {
//                 'value': el.value,
//                 'element': allAttributesText
//             };
//             data.select.push(obj);
//         }
//     });
//     const json = JSON.stringify(data);
//
// function enumElements(el) {
//     let attributes = el.attributes;
//     const attributeTexts = [];
//     for (let i = 0; i < attributes.length; i++) {
//         const attribute = attributes[i];
//         const attributeName = attribute.name;
//         const attributeValue = attribute.value;
//
//         const attributeText = attributeName + '="' + attributeValue + '"';
//         attributeTexts.push(attributeText);
//     }
//     return '[' + attributeTexts.join('][') + ']';
// }