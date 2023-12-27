const express = require('express');
const WhatsappService = require("../services/whatsappService");
const router = express.Router();

// runWhatsappSpammer, checkInterestedStatus, auth, checkAuth, getRemote, executeADBCommand

const service = new WhatsappService();

router.post('/auth', async (req, res) => {
  await service.auth();
  res.send(true);
});

router.post('/runWhatsappSpammer', async (req, res) => {
  await service.runWhatsappSpammer(req.body.clients, req.body.message).then(
    result => res.send(result)
  );
});

router.get('/checkInterestedStatus', async (req, res) => {
  const clients = service.checkInterestedStatus();
  res.json(JSON.stringify(clients));
});

module.exports = router
