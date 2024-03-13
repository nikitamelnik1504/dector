const {getFileData, setFileData} = require("../utils/file.util");
const fs = require("fs").promises;

const SPAMMER_ADDRESS = process.env.SPAMMER_ADDRESS;
const PARSER_ADDRESS = process.env.PARSER_ADDRESS;
const ANDROID_SERVER_ADDRESS = process.env.ANDROID_SERVER_ADDRESS;

const CLIENTS_FILE = require.main.path + '/db/clients.json';
const CONFIG_FILE = require.main.path + '/db/config.json';
const PROCESS_FILE = require.main.path + '/db/processing.json';

let isProcessing = false;
let isAppiumStarted = false;

class CoreService {

  async getWhatsappAuthStatus() {
    let status;

    try {
      const response = await fetch(SPAMMER_ADDRESS + '/whatsapp/checkAuth').then(result => result.json());
      status = response.auth;
    } catch (err) {
      console.error('Error checking whatsapp auth status: ', err);
      return 'spammer error';
    }

    let config = JSON.parse(await this.loadConfig());

    await this.updateConfig(JSON.stringify({...config, auth: status}));

    return status;
  }

  async loadConfig() {
    return fs.readFile(CONFIG_FILE, {encoding: 'utf8'});
  }

  async updateConfig(config) {
    return fs.writeFile(CONFIG_FILE, config);
  }

  async loadInterestedStatusOfParsedClientsFromAutoria() {
    let interested_clients;

    try {
      interested_clients = await fetch(SPAMMER_ADDRESS + '/whatsapp/checkInterestedStatus').then(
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
    let authQrCode;

    try {
      authQrCode = await fetch(SPAMMER_ADDRESS + '/whatsapp/auth', {
        method: 'POST',
      });
    } catch (err) {
      console.log(`Error running Whatsapp auth qr code: ${err}`);
      return 'spammer error';
    }

    let config = JSON.parse(await this.loadConfig());
    await this.updateConfig(JSON.stringify({...config, auth: !!authQrCode ? 'authenticated' : 'not authenticated'}));

    return !!authQrCode ? 'authenticated' : 'not authenticated';
  }

  getWhatsappAuthQrImagePath() {
    return require.main.path + '/db/qr.png';
  }

  async getWhatsappSpamMessage() {
    let config_file = JSON.parse(await this.loadConfig());
    return config_file.spam_message;
  }

  async setWhatsappSpamMessage(message) {
    let config_file = JSON.parse(await this.loadConfig());
    config_file.spam_message = message;
    await this.updateConfig(JSON.stringify(config_file));
  }

  async logoutFromWhatsapp() {
    await fetch(ANDROID_SERVER_ADDRESS + '/whatsapp/resetData')
      .then(result => result.json())
      .then(data => console.log(data));

    const config = JSON.parse(await this.loadConfig());
    await this.updateConfig(JSON.stringify({...config, auth: 'not authenticated'}));

    return 'not authenticated';
  }

  async loadProcessQueueList() {
    return await fs.readFile(PROCESS_FILE, 'utf8');
  }

  async addParseJobToProcessQueue(data) {
    let jsonData = JSON.parse(data);

    getFileData(PROCESS_FILE, (processing_data) => {
      if (processing_data) {
        processing_data = JSON.parse(processing_data);
        const foundedProcessing = processing_data.some(obj => {
          const objCopy = {...obj};
          delete objCopy.id;
          delete objCopy.status;
          delete jsonData.id;
          delete jsonData.status;
          return JSON.stringify(objCopy) === JSON.stringify(jsonData);
        });
        console.log(foundedProcessing);
        if (!foundedProcessing) {
          const id = processing_data[processing_data.length - 1].id;
          jsonData.id = id + 1;
          jsonData.status = 'parsing';
          processing_data.push(jsonData);
          setFileData(PROCESS_FILE, processing_data);
        }
      } else {
        let arr = [];
        arr.push({
          ...JSON.parse(data),
          id: 1,
          status: 'parsing'
        });
        setFileData(PROCESS_FILE, arr);
      }

      if (!isProcessing) {
        isProcessing = true;
        this.startProcessQueue();
      }
    });
  }

  async startProcessQueue() {
    await getFileData(PROCESS_FILE, async (json) => {
      if (json.indexOf('parsing') !== -1) {
        const data = JSON.parse(json);

        for (const element of data) {
          if (element.status === 'parsing') {
            try {
              await fetch(PARSER_ADDRESS + '/autoria/parseSearch', {
                method: 'POST',
                headers: {
                  'Accept': 'application/json',
                  'Content-Type': 'application/json'
                },
                body: JSON.stringify(element)
              })
              console.log('PARSING COMPLETED');
              element.status = 'sending';
            } catch (error) {
              console.log(`Error executing the request: ${error}`);
            }
          }
        }
        setFileData(PROCESS_FILE, data);
        console.log('puppeteer close');
        await this.startProcessQueue();
      } else {
        if (!isAppiumStarted) {
          getFileData(require.main.path + '/db/clients.json', async (json) => {
            const data = JSON.parse(json);
            const filteredData = data.filter(process => process.status === 'sending');
            isAppiumStarted = true;
            await fetch(SPAMMER_ADDRESS + '/whatsapp/runWhatsappSpammer', {
              method: 'POST',
              headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json'
              },
              body: JSON.stringify({
                clients: JSON.stringify(filteredData),
                message: await this.getWhatsappSpamMessage()
              })
            });
            isAppiumStarted = false;
          });
        }

        setInterval(async () => {
          this.startProcessQueue();
        }, 60000)
      }
    });
  }

  async getEmulatorStatus() {
    let status;

    try {
      const response = await fetch(ANDROID_SERVER_ADDRESS + '/status')
        .then(result => result.json());
      status = response.status;
    } catch (error) {
      status = 'emulator error';
    }

    return status;
  }

  async getEmulatorScreenshot() {
    return (await fetch(ANDROID_SERVER_ADDRESS + '/screenshot').then(result => result.json())).screenshot_path;
  }
}

module.exports = CoreService;
