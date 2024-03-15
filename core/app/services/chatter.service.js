const {remote} = require('webdriverio');
const fs = require("fs").promises;

const EmulatorService = require("./emulator.service");

const APPIUM_ANDROID_HOST = process.env.ANDROID_SERVER_APPIUM_HOST;
const APPIUM_ANDROID_PORT = process.env.ANDROID_SERVER_APPIUM_PORT;
const CONFIG_FILE = require.main.path + '/db/config.json';

class ChatterService {

  emulatorService;

  constructor() {
    this.emulatorService = new EmulatorService();
  }

  async getWhatsappChatter() {
    return AndroidWhatsappChatter.initialize({
      appium: {
        host: APPIUM_ANDROID_HOST,
        port: +APPIUM_ANDROID_PORT
      }
    }, this.emulatorService.getEmulator(), CONFIG_FILE);
  }
}

class AndroidWhatsappChatter {

  whatsapp;
  androidEmulator;
  configurationFilePath;

  constructor(androidWhatsapp, androidEmulator, configurationFilePath) {
    this.whatsapp = androidWhatsapp;
    this.androidEmulator = androidEmulator;
    this.configurationFilePath = configurationFilePath;
  }

  static async initialize(options = {appium: {host: '', port: 0}}, androidEmulator, configurationFilePath) {
    let androidWhatsapp;

    try {
      androidWhatsapp = await AndroidWhatsapp.initialize(options.appium.host, options.appium.port);
    } catch (error) {
      return;
    }

    return new AndroidWhatsappChatter(androidWhatsapp, androidEmulator, configurationFilePath);
  }

  async getAuthenticationStatus() {
    // @todo Fix bug on active jobs running.
    await this.whatsapp.closeApp();
    await this.whatsapp.openApp();

    return !(await this.whatsapp.getWelcomeEulaScreen() || await this.whatsapp.getWelcomeLanguageScreen());
  }

  async authenticate() {
    await this.whatsapp.closeApp();
    await this.whatsapp.openApp();
    await this.whatsapp.pressNextButtonOnTheWelcomeLanguageScreen();
    await this.whatsapp.pressEulaAcceptButtonOnTheWelcomeEulaScreen();
    await this.whatsapp.pressDotsButtonOnThePhoneNumberScreen();
    await this.whatsapp.pressLinkAsCompanionDeviceButtonOnThePhoneNumberScreen();
    await new Promise((resolve) => setTimeout(resolve, 10000));
    return await this.whatsapp.screenshot(require.main.path + '/db', 'qr.png');
  }

  async deauthenticate() {
    await this.whatsapp.closeApp();
    return await this.androidEmulator.resetAppData('com.whatsapp');
  }

  async setChatMessage(message) {
    const configJSON = JSON.parse(await fs.readFile(this.configurationFilePath, {encoding: 'utf8'}));
    configJSON.chatter.whatsapp.message = message;
    await fs.writeFile(this.configurationFilePath, JSON.stringify(configJSON), {encoding: 'utf8'});
  }

  getChatMessage() {
  }

  sendMessage(phone_number) {
  }

}

class AndroidWhatsapp {

  appiumConnection;

  constructor(appiumConnection) {
    this.appiumConnection = appiumConnection;
  }

  static async initialize(appium_hostname, appium_port) {
    let appiumConnection;

    try {
      appiumConnection = await remote({
        path: '/',
        hostname: appium_hostname,
        port: appium_port,
        capabilities: {
          platformName: 'Android',
          'appium:deviceName': 'Nexus 6',
          'appium:appPackage': 'com.whatsapp',
          'appium:appActivity': 'com.whatsapp.Main',
          "appium:automationName": 'uiautomator2',
          'appium:noReset': true,
          'appium:fullReset': false,
          'appium:newCommandTimeout': 0,
          'appium:adbExecTimeout': 2147483647,
          'appium:appWaitDuration': 0,
          'appium:uiautomator2ServerLaunchTimeout': 6000000,
          'appium:uiautomator2ServerInstallTimeout': 6000000
        }
      });
    } catch (error) {
      return;
    }

    return new AndroidWhatsapp(appiumConnection);
  }

  async closeApp() {
    await this.appiumConnection.execute('mobile: terminateApp', {appId: 'com.whatsapp'});
  }

  async openApp() {
    await this.appiumConnection.execute('mobile: activateApp', {appId: 'com.whatsapp'});

    if (await this.getRomAlert()) {
      await this.closeRomAlert();
    }
  }

  async getWelcomeLanguageScreen() {
    return await this.findElement('resourceId("com.whatsapp:id/next_button")', 5000);
  }

  async pressNextButtonOnTheWelcomeLanguageScreen() {
    return await this.elementClick('resourceId("com.whatsapp:id/next_button")', 5000);
  }

  async pressEulaAcceptButtonOnTheWelcomeEulaScreen() {
    return await this.elementClick('resourceId("com.whatsapp:id/eula_accept")', 5000);
  }

  async pressDotsButtonOnThePhoneNumberScreen() {
    return await this.elementClick('resourceId("com.whatsapp:id/menuitem_overflow")', 5000);
  }

  async pressLinkAsCompanionDeviceButtonOnThePhoneNumberScreen() {
    return await this.elementClick('text("Link as companion device")', 5000);
  }

  async screenshot(path, name) {
    let screenshotBuffer = Buffer.from(await this.appiumConnection.takeScreenshot(), 'base64');
    await fs.writeFile(path + '/' + name, screenshotBuffer);
    return path + '/' + name;
  }

  async getWelcomeEulaScreen() {
    return await this.findElement('resourceId("com.whatsapp:id/eula_accept")', 5000);
  }

  async debugPageSource() {
    console.log(await this.appiumConnection.getPageSource());
  }

  async getRomAlert() {
    return await this.findElement('resourceId("com.whatsapp:id/alertTitle")', 5000);
  }

  async closeRomAlert() {
    return await this.elementClick('resourceId("android:id/button2")', 5000);
  }

  async findElement(element, timeout) {
    try {
      const selector = `android=new UiSelector().${element}`;
      await this.appiumConnection.$(selector).waitForDisplayed({timeout: timeout});
      return await this.appiumConnection.$(selector);
    } catch {
      return false;
    }
  }

  async elementClick(element, timeout) {
    try {
      const el = await this.findElement(element, timeout);
      if (el !== null) {
        await el.click();
      }
    } catch (err) {
      console.log(`element ${element} undefined` + '' + err);
    }
  }

}

module.exports = ChatterService;
