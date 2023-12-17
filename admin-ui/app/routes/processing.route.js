const express = require('express');
const router = express.Router();
const fs = require('fs');
const { getFileData, setFileData } = require('../utils/file.util');

const PARSER_HOST = 'http://parser:3000';

const processing_path = require.main.path + '/db/processing.json';
let isProcessing = false;

router.get('/', (req, res) => {
  res.render('processing');
});

router.get('/get', (req, res) => {
  fs.readFile(processing_path, 'utf8', (err, processing_data) => {
    res.json(processing_data);
  });
});

router.post('/add', (req, res) => {
  let data = '';

  req.on('data', (chunk) => {
    data += chunk;
  });

  req.on('end', () => {
    let jsonData = JSON.parse(data);
    waitProcess();

    function waitProcess() {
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
          arr = [];
          arr.push({
            ...JSON.parse(data),
            id: 1,
            status: 'parsing'
          });
          setFileData(processing_path, arr);
        }

        if (!isProcessing) {
          isProcessing = true;
          processQueue();
        }
      });
    }

    res.statusCode = 200;
    res.end(JSON.stringify(true));
    let isAppiumStarted = false;

    async function processQueue() {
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
                element.status = 'sending';
              } catch (error) {
                console.log(`Error executing the request: ${error}`);
              }
            }
          }
          setFileData(processing_path, data);
          console.log('puppeteer close');
          await processQueue();
        } else {
          if (!isAppiumStarted) {
            getFileData(require.main.path + '/db/clients.json', async (json) => {
              const data = JSON.parse(json);
              const filteredData = data.filter(process => process.status === 'sending');
              isAppiumStarted = true;
              // await runWhatsappSpammer(driver, filteredData, message);
              isAppiumStarted = false;
            });
          }
          await processQueue();
        }
      });
    }
  })
});

module.exports = router
