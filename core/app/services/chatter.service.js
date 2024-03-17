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
        port: APPIUM_ANDROID_PORT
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
    return new AndroidWhatsappChatter(new AndroidWhatsapp(options.appium.host, options.appium.port), androidEmulator, configurationFilePath);
  }

  async getAuthenticationStatus() {
    try {
      await this.whatsapp.createAppiumSession();
    } catch (error) {
      return; // @todo Throw error in 3.0.0 version.
    }

    await this.whatsapp.closeApp();
    await this.whatsapp.openApp();
    const status = !(await this.whatsapp.getWelcomeEulaScreen() || await this.whatsapp.getWelcomeLanguageScreen());

    await this.whatsapp.closeAppiumSession();

    return status;
  }

  async authenticate() {
    try {
      await this.whatsapp.createAppiumSession();
    } catch (error) {
      return; // @todo Throw error in 3.0.0 version.
    }

    await this.whatsapp.closeApp();
    await this.whatsapp.openApp();
    await this.whatsapp.pressNextButtonOnTheWelcomeLanguageScreen();
    await this.whatsapp.pressEulaAcceptButtonOnTheWelcomeEulaScreen();
    await this.whatsapp.pressDotsButtonOnThePhoneNumberScreen();
    await this.whatsapp.pressLinkAsCompanionDeviceButtonOnThePhoneNumberScreen();
    await new Promise((resolve) => setTimeout(resolve, 10000));
    const screenshot_path = await this.whatsapp.screenshot(require.main.path + '/db', 'qr.png');

    await this.whatsapp.closeAppiumSession();

    return screenshot_path;
  }

  async deauthenticate() {
    try {
      await this.whatsapp.createAppiumSession();
    } catch (error) {
      return; // @todo Throw error in 3.0.0 version.
    }

    await this.whatsapp.closeApp();

    await this.whatsapp.closeAppiumSession();

    return await this.androidEmulator.resetAppData('com.whatsapp');
  }

  async setChatMessage(message) {
    const configJSON = JSON.parse(await fs.readFile(this.configurationFilePath, {encoding: 'utf8'}));
    configJSON.chatter.whatsapp.message = message;
    await fs.writeFile(this.configurationFilePath, JSON.stringify(configJSON), {encoding: 'utf8'});
    return message;
  }

  async getChatMessage() {
    const configJSON = JSON.parse(await fs.readFile(this.configurationFilePath, {encoding: 'utf8'}));
    return configJSON.chatter.whatsapp.message;
  }

  async sendMessage(phone_number) {
    try {
      await this.whatsapp.createAppiumSession();
    } catch (error) {
      return; // @todo Throw error in 3.0.0 version.
    }

    await this.whatsapp.openApp();

    // @todo Implement auth status check in 3.0.0 version.

    if (!await this.whatsapp.getChatsScreen()) {
      return await this.whatsapp.closeAppiumSession();
    }
    await this.whatsapp.pressMessageButtonOnTheChatsScreen();
    await this.whatsapp.pressSearchButtonOnTheSelectContactScreen();
    await this.whatsapp.pressSearchFieldOnTheSelectContactScreen();
    await this.whatsapp.setSearchFieldValueOnTheSelectContactScreen(phone_number);
    if (!(await this.whatsapp.checkSearchResultOnTheSelectContactScreen(phone_number))) {
      return await this.whatsapp.closeAppiumSession();
    }
    await this.whatsapp.pressSearchResultOnTheSelectContactScreen();
    await this.whatsapp.setMessageFieldValueOnTheContactChatScreen(await this.getChatMessage());
    await this.whatsapp.pressSendMessageButtonOnTheContactChatScreen();

    await this.whatsapp.closeAppiumSession();
  }

}

class AndroidWhatsapp {

  appiumSession;
  appiumSettings = {
    hostname: null,
    port: null
  };

  constructor(appium_hostname, appium_port) {
    this.appiumSettings.hostname = appium_hostname;
    this.appiumSettings.port = +appium_port;
  }

  async createAppiumSession() {
    if (this.isAnyAppiumSessionActive()) {
      throw 'Error. Multiple sessions do not allowed!';
    }

    process.env.APPIUM_SESSION = 'active';

    try {
      this.appiumSession = await remote({
        path: '/',
        hostname: this.appiumSettings.hostname,
        port: this.appiumSettings.port,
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
      process.env.APPIUM_SESSION = '';
      // @todo Throw error in 3.0.0 version.
    }
  }

  isAnyAppiumSessionActive() {
    return process.env.APPIUM_SESSION === 'active';
  }

  async closeAppiumSession() {
    await this.appiumSession.deleteSession();
    process.env.APPIUM_SESSION = '';
  }

  async closeApp() {
    await this.appiumSession.execute('mobile: terminateApp', {appId: 'com.whatsapp'});
  }

  async openApp() {
    await this.appiumSession.execute('mobile: activateApp', {appId: 'com.whatsapp'});

    if (await this.getRomAlert()) {
      await this.closeRomAlert();
    }
  }

  async getWelcomeLanguageScreen() {
    // @todo Implement screen open in 3.0.0 version.
    return await this.findElement('resourceId("com.whatsapp:id/next_button")', 5000);
  }

  async getChatsScreen() {
    // @todo Implement screen open in 3.0.0 version.
    return await this.findElement('resourceId("com.whatsapp:id/fab")', 5000);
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

  async pressMessageButtonOnTheChatsScreen() {
    return await this.elementClick('resourceId("com.whatsapp:id/fab")', 5000);
  }

  async pressSearchButtonOnTheSelectContactScreen() {
    return await this.elementClick('resourceId("com.whatsapp:id/menuitem_search")', 5000);
  }

  async pressSearchFieldOnTheSelectContactScreen() {
    return await this.elementClick('resourceId("com.whatsapp:id/search_src_text")', 5000);
  }

  async setSearchFieldValueOnTheSelectContactScreen(value) {
    return await this.elementSetValue('resourceId("com.whatsapp:id/search_src_text")', value, 5000);
  }

  async checkSearchResultOnTheSelectContactScreen(value) {
    return !(await this.findElement(`text("No results found for '${value}'")`, 5000));
  }

  async pressSearchResultOnTheSelectContactScreen() {
    return await this.elementClick('resourceId("com.whatsapp:id/contactpicker_text_container")', 5000);
  }

  async setMessageFieldValueOnTheContactChatScreen(value) {
    return await this.elementSetValue('resourceId("com.whatsapp:id/entry")', value, 5000);
  }

  async pressSendMessageButtonOnTheContactChatScreen() {
    return await this.elementClick('resourceId("com.whatsapp:id/send")', 5000);
  }

  async screenshot(path, name) {
    let screenshotBuffer = Buffer.from(await this.appiumSession.takeScreenshot(), 'base64');
    await fs.writeFile(path + '/' + name, screenshotBuffer);
    return path + '/' + name;
  }

  async getWelcomeEulaScreen() {
    // @todo Implement screen open in 3.0.0 version.
    return await this.findElement('resourceId("com.whatsapp:id/eula_accept")', 5000);
  }

  async debugPageSource() {
    console.log(await this.appiumSession.getPageSource());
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
      await this.appiumSession.$(selector).waitForDisplayed({timeout: timeout});
      return await this.appiumSession.$(selector);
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

  async elementSetValue(element, value, timeout) {
    try {
      const el = await this.findElement(element, timeout);
      if (el !== null) {
        await el.setValue(value);
      }
    } catch (err) {
      console.log(`element ${element} undefined` + '' + err);
    }
  }

}

module.exports = ChatterService;
