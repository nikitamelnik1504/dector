const express = require('express');
const {spawn} = require('child_process');
const app = express();
const port = 3000;

app.get('/whatsapp/resetData', async (req, res) => {
  await spawn('adb', ['shell', 'pm', 'clear', 'com.whatsapp']);
  res.send(JSON.stringify('Data reset successful.'));
});

app.listen(port, () => {
  console.log(`Android Server API is running on ${port} port.`);
});

module.exports = app;
