const {remote} = require('webdriverio');
const {clearInterval} = require('timers');
const fs = require('fs');

const APPIUM_ANDROID_HOST = process.env.ANDROID_SERVER_APPIUM_HOST;
const APPIUM_ANDROID_PORT = process.env.ANDROID_SERVER_APPIUM_PORT;

class WhatsappService {
  driver;

  constructor() {
    this.init();
  }

  async createSession() {
    return await remote({
      path: '/',
      hostname: APPIUM_ANDROID_HOST,
      port: +APPIUM_ANDROID_PORT,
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
  }

  async init() {
    // @todo Optimize self call.
    try {
      this.driver = await this.createSession();
    } catch {
      const interval = setInterval(async () => {
        try {
          this.driver = await this.createSession();
          clearInterval(interval);
        } catch {
          console.error('Appium is not available from emulator container. Please wait...')
        }
      }, 30000);
    }
  }

  /**
   * @returns {Promise<[]>}
   */
  async checkInterestedStatus() {
    await this.driver.execute('mobile: terminateApp', {appId: 'com.whatsapp'});
    await this.driver.execute('mobile: activateApp', {appId: 'com.whatsapp'});

    const interested_clients = [];

    if (await this.findElement('resourceId("com.whatsapp:id/contact_row_container")', 10000)) {
      const container = await this.driver.$$('android=new UiSelector().resourceId("com.whatsapp:id/contact_row_container")');

      for (const element of container) {
        await element.waitForDisplayed({timeout: 5000});
        await element.click();
        const numberElement = await this.findElement('resourceId("com.whatsapp:id/conversation_contact_name")', 5000);
        const messageElements = await this.driver.$$('android=new UiSelector().resourceId("com.whatsapp:id/message_text")');
        const messageElement = await messageElements[messageElements.length - 1];
        const number = await numberElement.getText();
        const message = await messageElement.getText();

        interested_clients.push({
          'number': number,
          'message': message
        });

        if (await this.findElement('resourceId("com.whatsapp:id/whatsapp_toolbar_home")', 5000)) {
          await this.elClick('resourceId("com.whatsapp:id/whatsapp_toolbar_home")', 5000);
        }
      }
    } else {
      await this.driver.execute('mobile: terminateApp', {appId: 'com.whatsapp'});
    }

    return interested_clients;
  }

  async runWhatsappSpammer(clients_list, message) {
    let index = 0;
    const decline_clients = [];

    for (const client_list of clients_list) {
      for (const client of client_list.clients) {
        index++;
        const number = client.number;
        let client_phone = number.replace(/[()]/g, "");
        //client_phone = '380688400671';
        client_phone = '38' + client_phone;
        if (await this.sendMessage(client_phone, message)) {
          await this.driver.back();
        } else {
          decline_clients.push(client);
          await this.reloadApp();
        }
      }

      getFileData(require.main.path + '/db/clients.json', (json) => {
        const data = JSON.parse(json);
        const client = data.find(filter => filter.filter_id === client_list.filter_id);

        function isClientDeclined(client) {
          for (const decline_client of decline_clients) {
            if (decline_client.id === client.id) {
              return true;
            }
          }
          return false;
        }

        for (const client_data of client.clients) {
          if (!isClientDeclined(client_data)) {
            client_data.status = 'complete';
            client_data.messanger = 'whatsapp';
            client_data.message_to = message;
          }
        }

        client.status = 'complete';
        setFileData(require.main.path + '/db/clients.json', data);
      })

      getFileData(require.main.path + '/db/processing.json', (json) => {
        const data = JSON.parse(json);

        const client = data.find(filter => filter.id === client_list.filter_id);
        client.status = 'complete';
        setFileData(require.main.path + '/db/processing.json', data);
      });
    }
    // await driver.getPageSource(); # Get All Xml on the page
  }

  async sendMessage(client_phone, message) {
    if (await this.findElement('resourceId("com.whatsapp:id/fab")', 30000)) {
      await this.elClick('resourceId("com.whatsapp:id/fab")', 30000);
    } else {
      await this.elClick('text("Send message")', 30000);
    }

    await this.elClick('resourceId("com.whatsapp:id/menuitem_search")', 30000);
    await new Promise((resolve) => setTimeout(resolve, 5000));
    await this.elClick('resourceId("com.whatsapp:id/search_src_text")', 30000);
    await new Promise((resolve) => setTimeout(resolve, 5000));
    await this.elSetValue('resourceId("com.whatsapp:id/search_src_text")', client_phone, 30000);
    await new Promise((resolve) => setTimeout(resolve, 5000));
    if (await this.findElement(`text("No results found for '${client_phone}'")`, 30000)) {
      return false;
    }
    await new Promise((resolve) => setTimeout(resolve, 5000));
    await this.elClick('resourceId("com.whatsapp:id/contactpicker_text_container")', 30000);
    await new Promise((resolve) => setTimeout(resolve, 5000));
    await this.elSetValue('resourceId("com.whatsapp:id/entry")', message, 30000);
    await new Promise((resolve) => setTimeout(resolve, 5000));
    if (await this.findElement('resourceId("com.whatsapp:id/send")', 30000)) {
      await this.elClick('resourceId("com.whatsapp:id/send")', 30000);
      return true;
    }
  }

  async auth() {
    await this.driver.execute('mobile: terminateApp', {appId: 'com.whatsapp'});
    await this.driver.execute('mobile: activateApp', {appId: 'com.whatsapp'});

    if (await this.findElement('resourceId("com.whatsapp:id/next_button")', 10000)) {
      await this.elClick('resourceId("com.whatsapp:id/next_button")');
    }

    if (await this.findElement('resourceId("com.whatsapp:id/eula_accept")', 10000)) {
      await this.elClick('resourceId("com.whatsapp:id/eula_accept")');
    }

    await this.elClick('resourceId("com.whatsapp:id/menuitem_overflow")', 10000);
    await this.elClick('text("Link as companion device")', 10000);

    await new Promise((resolve) => setTimeout(resolve, 15000));
    await this.screenshot(require.main.path + '/db', 'qr.png');

    return true;
  }

  async checkAuth() {
    await this.driver.execute('mobile: terminateApp', {appId: 'com.whatsapp'});
    await this.driver.execute('mobile: activateApp', {appId: 'com.whatsapp'});

    if (await this.findElement('resourceId("com.whatsapp:id/next_button")', 6000)) {
      return false;
    }

    if (await this.findElement('resourceId("com.whatsapp:id/eula_accept")', 6000)) {
      return false;
    }

    return true;
  }

  async findElement(element, timeout) {
    try {
      const selector = `android=new UiSelector().${element}`;
      await this.driver.$(selector).waitForDisplayed({timeout: timeout});
      return await this.driver.$(selector);
    } catch {
      return null;
    }
  }

  async elClick(element, timeout) {
    try {
      const el = await this.findElement(element, timeout);
      if (el !== null) {
        await el.click();
      }
    } catch (err) {
      console.log(`element ${element} undefined` + '' + err);
    }
  }

  async elSetValue(element, value, timeout) {
    try {
      const el = await this.findElement(element, timeout);
      if (el !== null) {
        await el.setValue(value);
      }
    } catch (err) {
      console.log(`element ${element} undefined` + '' + err);
    }
  }

  async reloadApp() {
    await this.driver.execute('mobile: terminateApp', {appId: 'com.whatsapp'});
    await this.driver.execute('mobile: activateApp', {appId: 'com.whatsapp'});
    await new Promise((resolve) => setTimeout(resolve, 5000));
  }

  async screenshot(path, name) {
    let screenshotBuffer = Buffer.from(await this.driver.takeScreenshot(), 'base64');
    fs.writeFileSync(path + '/' + name, screenshotBuffer);
  }
}

function getFileData(path, callback) {
  if (fs.existsSync(path)) {
    fs.readFile(path, 'utf-8', (err, data) => {
      callback(data, err);
    });
  }
}

function setFileData(path, data) {
  fs.writeFileSync(path, JSON.stringify(data), 'utf8', (error) => {
  });
}

module.exports = WhatsappService;
