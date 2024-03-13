const {remote} = require('webdriverio');

const APPIUM_ANDROID_HOST = process.env.ANDROID_SERVER_APPIUM_HOST;
const APPIUM_ANDROID_PORT = process.env.ANDROID_SERVER_APPIUM_PORT;

class ChatterService {
  async getWhatsappChatter() {
    return AndroidWhatsappChatter.initialize({
      appium: {
        host: APPIUM_ANDROID_HOST,
        port: +APPIUM_ANDROID_PORT
      }
    });
  }
}

class AndroidWhatsappChatter {

  whatsapp;

  constructor(androidWhatsapp) {
    this.whatsapp = androidWhatsapp;
  }

  static async initialize(options = {appium: {host: '', port: 0}}) {
    let androidWhatsapp;

    try {
      androidWhatsapp = await AndroidWhatsapp.initialize(options.appium.host, options.appium.port);
    } catch (error) {
      return;
    }

    return new AndroidWhatsappChatter(androidWhatsapp);
  }

  async getAuthenticationStatus() {
    await this.whatsapp.closeApp();
    await this.whatsapp.openApp();

    return !(await this.whatsapp.getWelcomeEulaScreen() || await this.whatsapp.getWelcomeLanguageScreen());
  }

  authenticate() {
  }

  deauthenticate() {
  }

  setChatMessage(message) {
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
  }

  async getWelcomeLanguageScreen() {
    return await this.findElement('resourceId("com.whatsapp:id/next_button")', 5000);
  }

  async getWelcomeEulaScreen() {
    return await this.findElement('resourceId("com.whatsapp:id/eula_accept")', 5000);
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

}

module.exports = ChatterService;
