const express = require('express');
const router = express.Router();
const { getFileData, setFileData } = require('../utils/file.util');


// @todo Implement in 2.2.1 version.
// /api/job/loadInterestedStatusOfParsedClientsFromAutoria [ GET ]
// /api/job/add [ POST ]
// /api/job/get [ GET ]

router.get('/loadInterestedStatusOfParsedClientsFromAutoria', apiController.loadInterestedStatusOfParsedClientsFromAutoria); // @todo Convert to POST.
router.get('/config/get', apiController.loadConfig);
router.get('/processing/get', apiController.loadProcessQueueList);
router.post('/processing/add', apiController.addParseJobToProcessQueue);

router.get('/client/:id', async (req, res) => {
  const id = parseInt(req.params.id);

  getFileData(require.main.path + '/db/clients.json', async (json) => {
    const data = JSON.parse(json);
    const client = data.map(el => el.clients.find(filter => filter.id === id));
    res.render('client', client[0]);
  });
});

router.get('/clients/delete', async (req, res) => {
  getFileData(require.main.path + '/db/clients.json', async (json) => {
    const data = JSON.parse(json);
    for (el of data) {
      if (el.status === 'complete') {
        delete el;
      }
    }
    console.log(data);
  });
});
