import WhatsappChatterInterface from "./WhatsappChatterInterface";
import AndroidCommunicator from "../AndroidCommunicator";
import ChatterError from "../../core/ChatterError";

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
      throw error;
    }

    try {
      appAgent = await deviceAgent.startAppAgent('Whatsapp');
    } catch (error) { // @todo Implement AppAgent error type in 3.0.0.
      this.androidCommunicator.stopDeviceAgent();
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
    } catch (error) { // @todo Implement DeviceAgent error type in 3.0.0.
      throw error;
    }

    try {
      appAgent = await deviceAgent.startAppAgent('Whatsapp');
    } catch (error) { // @todo Implement AppAgent error type in 3.0.0.
      this.androidCommunicator.stopDeviceAgent();
      throw error;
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
    } catch (error) { // @todo Implement DeviceAgent error type in 3.0.0.
      throw error;
    }

    try {
      appAgent = await deviceAgent.startAppAgent('Whatsapp');
    } catch (error) { // @todo Implement AppAgent error type in 3.0.0.
      this.androidCommunicator.stopDeviceAgent();
      throw error;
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
    } catch (error) { // @todo Implement DeviceAgent error type in 3.0.0.
      throw error;
    }

    try {
      appAgent = await deviceAgent.startAppAgent('Whatsapp');
    } catch (error) { // @todo Implement AppAgent error type in 3.0.0.
      this.androidCommunicator.stopDeviceAgent();
      throw error;
    }

    try {
      await appAgent.closeApp();
      await appAgent.openApp();

      // @todo Implement auth status check in 3.0.0 version.

      if (!await appAgent.getChatsScreen()) {
        // @todo Run getAuthorAuthorizationStatus() in 3.0.0 version if the chats screen is missing.
        throw new ChatterError('Author is not authorized.', 0);
      }

      await appAgent.pressMessageButtonOnTheChatsScreen();
      await appAgent.pressSearchButtonOnTheSelectContactScreen();
      await appAgent.pressSearchFieldOnTheSelectContactScreen();
      await appAgent.setSearchFieldValueOnTheSelectContactScreen(<string>this.receiver);
      if (await appAgent.checkSearchResultOnTheSelectContactScreen(<string>this.receiver)) {
        await appAgent.pressSearchResultOnTheSelectContactScreen();

        if (await appAgent.getDisappearingMessagesScreen()) {
          await appAgent.pressOkButtonOnTheDisappearingMessagesScreen();
        }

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

export default WhatsappAndroidChatter;