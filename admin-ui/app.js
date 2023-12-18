// const { parseSearch } = require('./puppeteer.js');
// const { runWhatsappSpammer, checkInterestedStatus, auth, authNextStep, checkAuth, getRemote, executeADBCommand } = require('./emulator/appium.js');
// const { getFileData } = require('./functions');

const fs = require('fs');
const {exec, spawn} = require('child_process');
const path = require('path');
const express = require('express');
const app = express();

const SPAMMER_HOST = 'http://spammer:3000';

function getFileData(path, callback) {
  if (fs.existsSync(path)) {
    fs.readFile(path, 'utf-8', (err, data) => {
      callback(data, err);
    });
  }
}

app.set('view engine', 'ejs');
app.use(express.static(path.join(__dirname, 'assets')));

const routes = require('./app/routes');
app.use('/', routes)


app.get('/login', (req, res) => {
  res.render('login');
})

app.get('/', (req, res) => {
  res.render('create-job');
});

app.get('/client/:id', async (req, res) => {
  const id = parseInt(req.params.id);

  getFileData('./db/clients.json', async (json) => {
    const data = JSON.parse(json);
    const client = data.map(el => el.clients.find(filter => filter.id === id));
    res.render('client', client[0]);
  });
});

app.get('/screenshot', (req, res) => {
  executeADBCommand(`exec-out screencap -p > ./assets/screenshotStep.png`);
  new Promise((resolve) => setTimeout(resolve, 5000));
  res.render('screenshot');
});


app.listen(3000, () => {
  console.log('Сервер запущений');
  //runEmulator();
});

function runEmulator() {
  const docker = 'docker';
  const emulatorArgs = ['exec', '--privileged', 'appium-android-server', 'emulator', '@nexus', '-no-window', '-no-snapshot', '-noaudio', '-no-boot-anim', '-memory', '648', '-accel', 'on', '-gpu', 'swiftshader_indirect', '-camera-back', 'none', '-cores', '4'];
  const emulatorProcess = spawn(docker, emulatorArgs, {stdio: 'inherit'});
  new Promise((resolve) => setTimeout(resolve, 15000));
  const appiumProcess = spawn(docker, ['exec', '--privileged', 'appium-android-server', 'bash', '-c', 'appium -p 5900'])
  new Promise((resolve) => setTimeout(resolve, 15000));

  emulatorProcess.on('exit', async (code) => {
    if (code !== 0) {
      await spawn(docker, ['restart', 'appium-android-server']);
      console.log('restart');
      console.log('Command exited with non-zero status, restarting...');
      await runEmulator();
    }
  });
}