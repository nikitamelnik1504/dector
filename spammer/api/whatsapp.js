const express = require('express');
const WhatsappService = require("../services/whatsappService");
const router = express.Router();

// checkAuth

const service = new WhatsappService();

router.post('/auth', async (req, res) => {
  await service.auth();
  res.send(true);
});

router.get('/checkAuth', async (req, res) => {
  await service.checkAuth().then(
    result => res.send(result)
  );
});

router.post('/runWhatsappSpammer', async (req, res) => {
  await service.runWhatsappSpammer(JSON.parse(req.body.clients), req.body.message).then(
    result => res.send(result)
  );
});

router.get('/checkInterestedStatus', async (req, res) => {
  await service.checkInterestedStatus().then(
    result => res.json(JSON.stringify(result))
  );
});

module.exports = router
