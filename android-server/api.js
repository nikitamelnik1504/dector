const express = require('express');
const {spawn} = require('child_process');
const app = express();
const port = 3000;

app.get('/whatsapp/resetData', async (req, res) => {
  await spawn('docker', ['exec', '--privileged', 'android-server', 'adb', 'shell', 'pm', 'clear', 'com.whatsapp']);
});

app.listen(port, () => {
  console.log(`Android Server API is running ${port}.`);
});

module.exports = app;
