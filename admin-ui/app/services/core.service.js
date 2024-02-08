const {getFileData, setFileData} = require("../utils/file.util");

const SPAMMER_HOST = 'http://spammer:3000';
const CLIENTS_FILE = require.main.path + '/db/clients.json';
const CONFIG_FILE = require.main.path + '/db/config.json';

class CoreService {

  async getWhatsappAuthStatus() {
    let status = false;

    try {
      status = await fetch(SPAMMER_HOST + '/whatsapp/checkAuth').then(
        result => result.json()
      );
    } catch (err) {
      console.error('Error checking whatsapp auth status: ', err);
      return false;
    }

    const data = {
      'auth': status
    }

    setFileData(CONFIG_FILE, data);

    return status;
  }

  async loadConfig() {
    let config;

    getFileData(CONFIG_FILE, (json) => {
      config = json;
    });

    return config;
  }

  async loadInterestedStatusOfParsedClientsFromAutoria() {
    let interested_clients;

    try {
      interested_clients = await fetch(SPAMMER_HOST + '/whatsapp/checkInterestedStatus').then(
        result => result.json()
      );
    } catch (err) {
      console.error('Error loading interested status of the clients: ', err);
      return;
    }

    if (interested_clients) {
      getFileData(CLIENTS_FILE, (json) => {
        const data = JSON.parse(json);

        for (const interested_client of interested_clients) {
          data.forEach(el => {
            const number = el.clients.find(filter => filter.number === interested_client.number);

            if (number) {
              number.interested = 'Yes';
              number.message_from = interested_client.message;
            }
          });
        }

        setFileData(CLIENTS_FILE, data);
      });
    }
  }

  async runWhatsappAuthByQr() {
    const authQrCode = await fetch(SPAMMER_HOST + '/whatsapp/auth', {
      method: 'POST',
    });

    setFileData(require.main.path + '/db/config.json', {'auth': !!authQrCode});

    return !!authQrCode;
  }

  async getWhatsappAuthQrImagePath() {
    return require.main.path + '/db/qr.png';
  }
}

module.exports = CoreService;
