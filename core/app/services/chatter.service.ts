const {remote} = require('webdriverio');
const fs = require("fs").promises;

const APPIUM_ANDROID_HOST = process.env.ANDROID_SERVER_APPIUM_HOST;
const APPIUM_ANDROID_PORT = process.env.ANDROID_SERVER_APPIUM_PORT;
const CONFIG_FILE = require.main.path + '/db/config.json';

class ChatterService {
    async getWhatsappChatter(userId) {
        return new WhatsappAndroidChatter(userId);
    }
}

interface ChatterInterface {
    setMessage(message);

    sendMessage();
}

interface WhatsappChatterInterface extends ChatterInterface {
    setReceiver(phone_number);
}

class AndroidCommunicator {

    deviceAgent?: AndroidDeviceAgent;
    userId;

    constructor(userId) {
        this.userId = userId;
    }

    static emulators = [
        {
            host: APPIUM_ANDROID_HOST, // @todo Replace with another var name.
            userId: 0
        },
    ];

    public startDeviceAgent() {
        const emulator = AndroidCommunicator.emulators.filter((value) => value.userId === this.userId);
        // @todo Check potentially missing emulator.
        return this.deviceAgent = new AndroidDeviceAgent({host: emulator.host});
    }

    public stopDeviceAgent() {
        this.deviceAgent = undefined;
    }
}

class AndroidDeviceAgent {

    emulator;
    appAgent?: AndroidAppAgent;

    constructor(emulator: { host: string }) { // @todo Create ts type.
        this.emulator = emulator;
    }

    static appAgents = {
        'Whatsapp': WhatsappAndroidAppAgent,
    };

    async startAppAgent(appName: string) {
        if (!(appName in AndroidDeviceAgent.appAgents)) {
            throw 'Missing agent for the current app.'
        }

        try {
            const appiumSession = await this.createAppiumSession({
                hostname: this.emulator.host,
                port: 4723, // @todo Implement proper port receive.
                appPackage: AndroidDeviceAgent.appAgents[appName].appPackage,
                appActivity: AndroidDeviceAgent.appAgents[appName].appActivity
            });
            // @todo Please implement busy appium logic here...

            const appAgent = new AndroidDeviceAgent.appAgents[appName]();
            appAgent.setAppiumSession(appiumSession);
            return this.appAgent = appAgent;
        } catch (error) {
            throw error;
        }
    }

    async stopAppAgent() {
        await this.closeAppiumSession(this.appAgent.getAppiumSession());
        this.appAgent = undefined;
    }

    async getBootStatus() {
        let status;

        try {
            const responseBody = await fetch('http://' + this.emulator.host + ':3000' +  '/status') // @todo Update.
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
            const responseBody = await fetch('http://' + this.emulator.host + ':3000' + '/screenshot').then(result => result.json()); // @todo Update.
            screenshot_path = responseBody.screenshot_path;
        } catch (error) {
            screenshot_path = false;
        }

        return screenshot_path;
    }

    async resetAppData(app_id) {
        // @todo Implement app_id arg in 3.0.0 version.
        try {
            await fetch('http://' + this.emulator.host + ':3000' + '/whatsapp/resetData'); // @todo Update.
        } catch (error) {
            return false;
        }
        return true;
    }

    private async createAppiumSession({hostname, port, appPackage, appActivity}) {
        let session;

        try {
            session = await remote({
                afterCommand: undefined, beforeCommand: undefined, onReload: undefined,
                path: '/',
                hostname,
                port,
                capabilities: {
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

    private async closeAppiumSession(session) {
        await session.deleteSession();
    }

}

class WhatsappAndroidChatter implements WhatsappChatterInterface {

    androidCommunicator;

    constructor(userId) {
        this.androidCommunicator = new AndroidCommunicator(userId);
    }

    async getAuthorAuthorizationStatus() {
        let deviceAgent, appAgent;

        try {
            deviceAgent = this.androidCommunicator.startDeviceAgent(); // @todo Implement async (agent pings, all checks and so on).
            appAgent = await deviceAgent.startAppAgent('Whatsapp');
        } catch (error) {
            return; // @todo Throw error in 3.0.0 version.
        }

        await appAgent.closeApp();
        await appAgent.openApp();
        const status = !(await appAgent.getWelcomeEulaScreen() || await appAgent.getWelcomeLanguageScreen());

        await appAgent.stopAppAgent();
        appAgent.stopDeviceAgent();

        return status;
    }

    // @todo Implement await until the user finish qr code scanning or timeout.
    async authorizeAuthor() {
        let deviceAgent, appAgent;

        try {
            deviceAgent = this.androidCommunicator.startDeviceAgent(); // @todo Implement async (agent pings, all checks and so on).
            appAgent = await deviceAgent.startAppAgent('Whatsapp');
        } catch (error) {
            return; // @todo Throw error in 3.0.0 version.
        }

        await appAgent.closeApp();
        await appAgent.openApp();
        await appAgent.pressNextButtonOnTheWelcomeLanguageScreen();
        await appAgent.pressEulaAcceptButtonOnTheWelcomeEulaScreen();
        await appAgent.pressDotsButtonOnThePhoneNumberScreen();
        await appAgent.pressLinkAsCompanionDeviceButtonOnThePhoneNumberScreen();
        await new Promise((resolve) => setTimeout(resolve, 10000));
        const screenshot_path = await deviceAgent.screenshot(require.main.path + '/db', 'qr.png');

        await appAgent.stopAppAgent();
        appAgent.stopDeviceAgent();

        return screenshot_path;
    }

    async deauthorizeAuthor() {
        let deviceAgent, appAgent;

        try {
            deviceAgent = this.androidCommunicator.startDeviceAgent(); // @todo Implement async (agent pings, all checks and so on).
            appAgent = await deviceAgent.startAppAgent('Whatsapp');
        } catch (error) {
            return; // @todo Throw error in 3.0.0 version.
        }

        await appAgent.closeApp();
        await deviceAgent.resetAppData('com.whatsapp');

        await appAgent.stopAppAgent();
        appAgent.stopDeviceAgent();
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
        let deviceAgent, appAgent;

        try {
            deviceAgent = this.androidCommunicator.startDeviceAgent(); // @todo Implement async (agent pings, all checks and so on).
            appAgent = await deviceAgent.startAppAgent('Whatsapp');
        } catch (error) {
            return; // @todo Throw error in 3.0.0 version.
        }

        await appAgent.closeApp();
        await appAgent.openApp();

        // @todo Implement auth status check in 3.0.0 version.

        if (!await appAgent.getChatsScreen()) {
            await appAgent.stopAppAgent();
            appAgent.stopDeviceAgent();
            return;
        }

        await appAgent.pressMessageButtonOnTheChatsScreen();
        await appAgent.pressSearchButtonOnTheSelectContactScreen();
        await appAgent.pressSearchFieldOnTheSelectContactScreen();
        await appAgent.setSearchFieldValueOnTheSelectContactScreen(phone_number);
        if (!(await appAgent.checkSearchResultOnTheSelectContactScreen(phone_number))) {
            await appAgent.stopAppAgent();
            appAgent.stopDeviceAgent();
            return;
        }
        await appAgent.pressSearchResultOnTheSelectContactScreen();
        await appAgent.setMessageFieldValueOnTheContactChatScreen(await this.getChatMessage());
        await appAgent.pressSendMessageButtonOnTheContactChatScreen();

        await appAgent.stopAppAgent();
        appAgent.stopDeviceAgent();
    }

}

class AndroidAppAgent {

    appiumSession;

    getAppiumSession() {
        return this.appiumSession;
    }

    setAppiumSession(session) {
        this.appiumSession = session;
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

    async debugPageSource() {
        console.log(await this.appiumSession.getPageSource());
    }
}

class WhatsappAndroidAppAgent extends AndroidAppAgent {

    static appPackage = 'com.whatsapp';
    static appActivity = 'com.whatsapp.Main';

    async openApp() {
        await this.appiumSession.execute('mobile: activateApp', {appId: 'com.whatsapp'});

        if (await this.getRomAlert()) {
            await this.closeRomAlert();
        }
    }

    async closeApp() {
        await this.appiumSession.execute('mobile: terminateApp', {appId: 'com.whatsapp'});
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

    async getChatsScreen() {
        // @todo Implement screen open in 3.0.0 version.
        return await this.findElement('resourceId("com.whatsapp:id/fab")', 5000);
    }

    async pressNextButtonOnTheWelcomeLanguageScreen() {
        return await this.elementClick('resourceId("com.whatsapp:id/next_button")', 5000);
    }
}

module.exports = ChatterService;
