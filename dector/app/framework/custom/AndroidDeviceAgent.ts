import WhatsappAndroidAppAgent from "./WhatsappAndroidAppAgent";

const fs = require("fs").promises;
import {remote} from "webdriverio";
import ChatterError from "../core/ChatterError";

const DECTOR_FILE = require.main?.path + '/db/dector.json';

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

  /**
   * @todo Implement AppAgent error type in 3.0.0.
   */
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

export default AndroidDeviceAgent;