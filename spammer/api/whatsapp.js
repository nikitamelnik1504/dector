const express = require('express');
const WhatsappService = require("../services/whatsappService");
const router = express.Router();

const service = new WhatsappService();

router.post('/auth', async (req, res) => {
  await service.auth();
  res.send(true);
});

router.get('/checkAuth', async (req, res) => {
  res.send(JSON.stringify({auth: await service.checkAuth() ? 'authenticated' : 'not authenticated'}));
});

router.post('/runWhatsappSpammer', async (req, res) => {
  await service.runWhatsappSpammer(JSON.parse(req.body.clients), req.body.message).then(
    result => res.send(result)
  );
});

router.get('/checkInterestedStatus', async (req, res) => {
  await service.checkInterestedStatus().then(
    result => res.send(result)
  );
});

module.exports = router
