const {getFileData, setFileData} = require('../utils/file.util');

const processing_path = require.main.path + '/db/processing.json';
let isProcessing = false;
let isAppiumStarted = false;

const PARSER_HOST = 'http://parser:3000';
const SPAMMER_HOST = 'http://spammer:3000';

let message;
getFileData(require.main.path + '/db/message.json', (json) => {
  message = JSON.parse(json);
});

class ProcessingService {
  async start(data) {
    let jsonData = JSON.parse(data);

    getFileData(processing_path, (processing_data) => {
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
          setFileData(processing_path, processing_data);
        }
      } else {
        let arr = [];
        arr.push({
          ...JSON.parse(data),
          id: 1,
          status: 'parsing'
        });
        setFileData(processing_path, arr);
      }

      if (!isProcessing) {
        isProcessing = true;
        this.processQueue();
      }
    });
  }

  async processQueue() {
    await getFileData(processing_path, async (json) => {
      if (json.indexOf('parsing') !== -1) {
        const data = JSON.parse(json);

        for (const element of data) {
          if (element.status === 'parsing') {
            try {
              await fetch(PARSER_HOST + '/autoria/parseSearch', {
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
        setFileData(processing_path, data);
        console.log('puppeteer close');
        await this.processQueue();
      } else {
        if (!isAppiumStarted) {
          getFileData(require.main.path + '/db/clients.json', async (json) => {
            const data = JSON.parse(json);
            const filteredData = data.filter(process => process.status === 'sending');
            isAppiumStarted = true;
            await fetch(SPAMMER_HOST + '/whatsapp/runWhatsappSpammer', {
              method: 'POST',
              headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json'
              },
              body: JSON.stringify({
                clients: JSON.stringify(filteredData),
                message
              })
            });
            isAppiumStarted = false;
          });
        }

        setInterval(async () => {
          this.processQueue();
        }, 60000)
      }
    });
  }
}

module.exports = ProcessingService;