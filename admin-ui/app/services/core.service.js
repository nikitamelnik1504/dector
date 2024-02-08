const {getFileData, setFileData} = require("../utils/file.util");
const fs = require("fs").promises;

const SPAMMER_HOST = 'http://spammer:3000';
const ANDROID_SERVER_HOST = 'http://android-server:3000';
const CLIENTS_FILE = require.main.path + '/db/clients.json';
const CONFIG_FILE = require.main.path + '/db/config.json';
const PROCESS_FILE = require.main.path + '/db/processing.json';
const WHATSAPP_MESSAGE_FILE = require.main.path + '/db/message.json';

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

  loadConfig() {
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

    setFileData(CONFIG_FILE, {'auth': !!authQrCode});

    return !!authQrCode;
  }

  getWhatsappAuthQrImagePath() {
    return require.main.path + '/db/qr.png';
  }

  setWhatsappChatMessage(message) {
    setFileData(WHATSAPP_MESSAGE_FILE, message);
  }

  async logoutFromWhatsapp() {
    await fetch(ANDROID_SERVER_HOST + '/whatsapp/resetData')
      .then(result => result.json())
      .then(data => console.log(data));

    const data = {
      'auth': false
    }

    setFileData(CONFIG_FILE, data);
  }

  async loadProcessList() {
    return await fs.readFile(PROCESS_FILE, 'utf8');
  }
}

module.exports = CoreService;
