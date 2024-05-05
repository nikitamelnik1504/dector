import "webdriverio"

const {remote} = require('webdriverio');
const fs = require("fs").promises;

const DECTOR_FILE = require.main?.path + '/db/dector.json';

class ChatterError extends Error {

  statusCode;

  constructor(message: string, statusCode: number) {
    super(message)
    this.statusCode = statusCode
  }
}

class ChatterService {
  getWhatsappChatter(userId: number) {
    return new WhatsappAndroidChatter(userId);
  }
}

interface ChatterInterface {
  setMessage(message: string): void;

  sendMessage(): void;
}

interface WhatsappChatterInterface extends ChatterInterface {
  setReceiver(phone_number: string): void;
}

class AndroidCommunicator {

  deviceAgent?: AndroidDeviceAgent;
  userId;

  constructor(userId: number) {
    this.userId = userId;
  }

  public async startDeviceAgent() {
    const servers = JSON.parse(await fs.readFile(DECTOR_FILE, {encoding: 'utf-8'})).chatter.servers;
    const emulator = servers.filter((value: any) => +value.userId === +this.userId ? value : false)[0];
    // @todo Check potentially missing emulator.
    return this.deviceAgent = new AndroidDeviceAgent({host: emulator.host, port: emulator.port});
  }

  public stopDeviceAgent() {
    this.deviceAgent = undefined;
  }
}

class AndroidAppAgent {

  appiumSession?: WebdriverIO.Browser; // @todo Replace WebdriverCommands type with IO.Browser.

  getAppiumSession() {
    return this.appiumSession;
  }

  setAppiumSession(session: WebdriverIO.Browser) {
    this.appiumSession = session;
  }

  async findElement(element: string, timeout: number) {
    try {
      const selector = `android=new UiSelector().${element}`;
      await this.appiumSession?.$(selector).waitForDisplayed({timeout: timeout});
      return await this.appiumSession?.$(selector);
    } catch {
      return false;
    }
  }

  async elementClick(element: string, timeout: number) {
    try {
      const el = await this.findElement(element, timeout);
      if (el !== null && el) {
        await el.click();
      }
    } catch (err) {
      console.log(`element ${element} undefined` + '' + err);
    }
  }

  async elementSetValue(element: string, value: string | number, timeout: number) {
    try {
      const el = await this.findElement(element, timeout);
      if (el !== null && el) {
        await el.setValue(value);
      }
    } catch (err) {
      console.log(`element ${element} undefined` + '' + err);
    }
  }

  async debugPageSource() {
    console.log(await this.appiumSession?.getPageSource());
  }
}

class WhatsappAndroidAppAgent extends AndroidAppAgent {

  static appPackage = 'com.whatsapp';
  static appActivity = 'com.whatsapp.Main';

  async openApp() {
    await this.appiumSession?.execute('mobile: activateApp', {appId: 'com.whatsapp'});

    if (await this.getRomAlert()) {
      await this.closeRomAlert();
    }
  }

  async screenshot(path: string, filename: string) {
    await this.appiumSession?.saveScreenshot(path + filename);
    return path + filename;
  }

  async closeApp() {
    await this.appiumSession?.execute('mobile: terminateApp', {appId: 'com.whatsapp'});
  }

  async getRomAlert() {
    return await this.findElement('resourceId("com.whatsapp:id/alertTitle")', 5000);
  }

  async closeRomAlert() {
    return await this.elementClick('resourceId("android:id/button2")', 5000);
  }

  async getWelcomeLanguageScreen() {
    // @todo Implement screen open in 3.0.0 version.
    return await this.findElement('resourceId("com.whatsapp:id/next_button")', 5000);
  }

  async getWelcomeEulaScreen() {
    // @todo Implement screen open in 3.0.0 version.
    return await this.findElement('resourceId("com.whatsapp:id/eula_accept")', 5000);
  }

  async pressSearchFieldOnTheSelectContactScreen() {
    return await this.elementClick('resourceId("com.whatsapp:id/search_src_text")', 5000);
  }

  async setSearchFieldValueOnTheSelectContactScreen(value: string) {
    return await this.elementSetValue('resourceId("com.whatsapp:id/search_src_text")', value, 5000);
  }

  async checkSearchResultOnTheSelectContactScreen(value: string) {
    return !(await this.findElement(`text("No results found for '${value}'")`, 5000));
  }

  async pressSearchResultOnTheSelectContactScreen() {
    return await this.elementClick('resourceId("com.whatsapp:id/contactpicker_text_container")', 5000);
  }

  async setMessageFieldValueOnTheContactChatScreen(value: string) {
    return await this.elementSetValue('resourceId("com.whatsapp:id/entry")', value, 5000);
  }

  async pressSendMessageButtonOnTheContactChatScreen() {
    return await this.elementClick('resourceId("com.whatsapp:id/send")', 5000);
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

  async pressContinueButtonOnTheLogoutScreen() {
    return await this.elementClick('resourceId("com.whatsapp:id/continue_button")', 5000);
  }

  async getLoggedOutScreen() {
    return await this.findElement('resourceId("com.whatsapp:id/post_logout_title")', 5000)
  }

  async getChatsScreen() {
    // @todo Implement screen open in 3.0.0 version.
    return await this.findElement('resourceId("com.whatsapp:id/fab")', 5000);
  }

  async pressNextButtonOnTheWelcomeLanguageScreen() {
    return await this.elementClick('resourceId("com.whatsapp:id/next_button")', 5000);
  }
}

class AndroidDeviceAgent {

  emulator;
  appAgent?: WhatsappAndroidAppAgent;

  constructor(emulator: { host: string, port: number }) { // @todo Create ts type.
    this.emulator = emulator;
  }

  static appAgents: Record<string, any> = {
    'Whatsapp': WhatsappAndroidAppAgent,
  };

  /**
   * Single-thread appium connection implementation.
   *
   * @todo Move to the separate method in 3.0.0 version.
   * @todo Implement port in 3.0.0 version.
   * @todo Implement multi-users in 3.0.0 version.
   */
  async getAppiumAvailabilityStatus(): Promise<boolean> {
    const appiumHosts = JSON.parse(await fs.readFile(DECTOR_FILE, {encoding: 'utf-8'})).chatter.servers;
    const currentAppiumHost = appiumHosts.filter((value: any, index: number) => {
      return value.host === this.emulator.host ? value : false;
    })[0];

    return currentAppiumHost.appium.status === 'inactive';
  }

  async setAppiumAvailabilityStatus(status: boolean) {
    const dectorConfig = JSON.parse(await fs.readFile(DECTOR_FILE, {encoding: 'utf-8'}));
    let currentAppiumHostIndex: number | false = false;
    dectorConfig.chatter.servers.filter((value: any, index: number) => {
      currentAppiumHostIndex = value.host === this.emulator.host ? index : false;
    })
    dectorConfig.chatter.servers[<number>(<unknown>currentAppiumHostIndex)].appium.status = status ? 'inactive' : 'active'
    await fs.writeFile(DECTOR_FILE, JSON.stringify(dectorConfig), {encoding: 'utf-8'});
  }

  async startAppAgent(appName: string): Promise<WhatsappAndroidAppAgent> {
    if (!(appName in AndroidDeviceAgent.appAgents)) {
      throw 'Missing agent for the current app.'
    }

    if (!(await this.getAppiumAvailabilityStatus())) {
      throw new ChatterError('Error! Cannot start app agent now because it is busy.', 31);
    }

    await this.setAppiumAvailabilityStatus(false);

    try {
      const appiumSession = await this.createAppiumSession({
        hostname: this.emulator.host,
        port: 4723, // @todo Implement proper port receive.
        appPackage: AndroidDeviceAgent.appAgents[appName].appPackage,
        appActivity: AndroidDeviceAgent.appAgents[appName].appActivity
      });

      const appAgent = new AndroidDeviceAgent.appAgents[appName]();
      appAgent.setAppiumSession(<WebdriverIO.Browser>appiumSession);
      return this.appAgent = appAgent;
    } catch (error) {
      await this.setAppiumAvailabilityStatus(true);
      throw error;
    }
  }

  async stopAppAgent() {
    await this.closeAppiumSession(<WebdriverIO.Browser>this.appAgent?.getAppiumSession());
    await this.setAppiumAvailabilityStatus(true);
    this.appAgent = undefined;
  }

  async getBootStatus() {
    let status;

    try {
      const responseBody = await fetch('http://' + this.emulator.host + ':' + this.emulator.port + '/status')
        .then(result => result.json());
      status = responseBody.status;
    } catch (error) {
      status = 'emulator error';
    }

    return status;
  }

  async getScreenshot() {
    let screenshot_path;

    try {
      const responseBody = await fetch('http://' + this.emulator.host + ':' + this.emulator.port + '/screenshot').then(result => result.json())
      screenshot_path = responseBody.screenshot_path;
    } catch (error) {
      screenshot_path = false;
    }

    return screenshot_path;
  }

  async resetAppData(app_id: string) {
    // @todo Implement app_id arg in 3.0.0 version.
    try {
      await fetch('http://' + this.emulator.host + ':' + this.emulator.port + '/whatsapp/resetData');
    } catch (error) {
      return false;
    }
    return true;
  }

  private async createAppiumSession({
                                      hostname,
                                      port,
                                      appPackage,
                                      appActivity
                                    }: {
    hostname: string,
    port: number,
    appPackage: string,
    appActivity: string
  }): Promise<WebdriverIO.Browser | undefined> {
    let session;

    try {
      session = await remote({
        afterCommand: undefined, beforeCommand: undefined, onReload: undefined,
        path: '/',
        hostname,
        port,
        capabilities: {
          platformName: 'Android',
          'appium:deviceName': 'Nexus 6',
          'appium:appPackage': appPackage,
          'appium:appActivity': appActivity,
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
      // @todo Throw error in 3.0.0 version.
    }

    return session;
  }

  private async closeAppiumSession(session: WebdriverIO.Browser) {
    await session.deleteSession();
  }

}

class WhatsappAndroidChatter implements WhatsappChatterInterface {

  androidCommunicator;
  message?: string;
  receiver?: string;

  constructor(userId: number) {
    this.androidCommunicator = new AndroidCommunicator(userId);
  }

  async getAuthorAuthorizationStatus() {
    let deviceAgent, appAgent;
    let authorizationStatus;

    try {
      deviceAgent = await this.androidCommunicator.startDeviceAgent(); // @todo Implement async (agent pings, all checks and so on).
    } catch (error) { // @todo Implement DeviceAgent error type in 3.0.0.
      return; // @todo Throw error in 3.0.0 version.
    }

    try {
      appAgent = await deviceAgent.startAppAgent('Whatsapp');
    } catch (error) { // @todo Implement AppAgent error type in 3.0.0.
      throw error;
    }

    try {
      await appAgent.closeApp();
      await appAgent.openApp();
      authorizationStatus = !(await appAgent.getWelcomeEulaScreen() || await appAgent.getWelcomeLanguageScreen() || await appAgent.getLoggedOutScreen());
    } catch (error) {
      await deviceAgent.stopAppAgent();
      this.androidCommunicator.stopDeviceAgent();
      throw error;
    }

    await deviceAgent.stopAppAgent();
    this.androidCommunicator.stopDeviceAgent();

    return authorizationStatus;
  }

  // @todo Implement await until the user finish qr code scanning or timeout.
  async authorizeAuthor() {
    let authorAuthorizationStatus;
    let screenshot_path;

    try {
      authorAuthorizationStatus = await this.getAuthorAuthorizationStatus();
    } catch (error) {
      throw error;
    }

    if (authorAuthorizationStatus) {
      throw new ChatterError('Error! Some author is already authorized. Please logout first.', 600);
    }

    let deviceAgent, appAgent;

    try {
      deviceAgent = await this.androidCommunicator.startDeviceAgent(); // @todo Implement async (agent pings, all checks and so on).
      appAgent = await deviceAgent.startAppAgent('Whatsapp');
    } catch (error) {
      return; // @todo Throw error in 3.0.0 version.
    }

    try {
      await appAgent.closeApp();
      await appAgent.openApp();
      if (await appAgent.getLoggedOutScreen()) {
        await appAgent.pressContinueButtonOnTheLogoutScreen();
      }
      await appAgent.pressNextButtonOnTheWelcomeLanguageScreen();
      await appAgent.pressEulaAcceptButtonOnTheWelcomeEulaScreen();
      await appAgent.pressDotsButtonOnThePhoneNumberScreen();
      await appAgent.pressLinkAsCompanionDeviceButtonOnThePhoneNumberScreen();
      await new Promise((resolve) => setTimeout(resolve, 10000));
      screenshot_path = await appAgent.screenshot(require.main?.path + '/db', 'qr.png'); // @todo Replace with getScreenshot(filename: string) in 3.0.0 version.
    } catch (error) {
      await deviceAgent.stopAppAgent();
      this.androidCommunicator.stopDeviceAgent();
      throw error;
    }

    await deviceAgent.stopAppAgent();
    this.androidCommunicator.stopDeviceAgent();

    return screenshot_path;
  }

  async deauthorizeAuthor() {
    let deviceAgent, appAgent;

    try {
      deviceAgent = await this.androidCommunicator.startDeviceAgent(); // @todo Implement async (agent pings, all checks and so on).
      appAgent = await deviceAgent.startAppAgent('Whatsapp');
    } catch (error) {
      return; // @todo Throw error in 3.0.0 version.
    }

    try {
      await appAgent.closeApp();
      await deviceAgent.resetAppData('com.whatsapp');
    } catch (error) {
      await deviceAgent.stopAppAgent();
      this.androidCommunicator.stopDeviceAgent();
      throw error;
    }

    await deviceAgent.stopAppAgent();
    this.androidCommunicator.stopDeviceAgent();
  }

  async sendMessage(): Promise<void> {
    let deviceAgent, appAgent;

    try {
      deviceAgent = await this.androidCommunicator.startDeviceAgent(); // @todo Implement async (agent pings, all checks and so on).
      appAgent = await deviceAgent.startAppAgent('Whatsapp');
    } catch (error) {
      throw error;
    }

    try {
      await appAgent.closeApp();
      await appAgent.openApp();

      // @todo Implement auth status check in 3.0.0 version.

      if (!await appAgent.getChatsScreen()) {
        throw new ChatterError('Author is not authorized.', 0);
      }

      await appAgent.pressMessageButtonOnTheChatsScreen();
      await appAgent.pressSearchButtonOnTheSelectContactScreen();
      await appAgent.pressSearchFieldOnTheSelectContactScreen();
      await appAgent.setSearchFieldValueOnTheSelectContactScreen(<string>this.receiver);
      if (await appAgent.checkSearchResultOnTheSelectContactScreen(<string>this.receiver)) {
        await appAgent.pressSearchResultOnTheSelectContactScreen();
        await appAgent.setMessageFieldValueOnTheContactChatScreen(<string>this.message);
        await appAgent.pressSendMessageButtonOnTheContactChatScreen();
      } else {
        console.log('Contact: ' + this.receiver + ' is not found in Whatsapp.', 1);
      }
    } catch (error) {
      await deviceAgent.stopAppAgent();
      this.androidCommunicator.stopDeviceAgent();
      throw error;
    }

    await deviceAgent.stopAppAgent();
    this.androidCommunicator.stopDeviceAgent();
  }

  setMessage(message: string): void {
    this.message = message;
  }

  setReceiver(phone_number: string): void {
    this.receiver = phone_number;
  }

}

module.exports = {ChatterService, ChatterError};
