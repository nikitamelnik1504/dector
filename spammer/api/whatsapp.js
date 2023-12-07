const express = require('express');
const WhatsappService = require("../services/whatsappService");
const router = express.Router();

// runWhatsappSpammer, checkInterestedStatus, auth, authNextStep, checkAuth, getRemote, executeADBCommand

const service = new WhatsappService();

router.post('/auth', (req, res) => {
  console.log(req.body);
  service.auth();
  res.status(200);
});

router.get('/checkInterestedStatus', async (req, res) => {
  const clients = service.checkInterestedStatus();
  res.json(JSON.stringify(clients));
});

module.exports = router
