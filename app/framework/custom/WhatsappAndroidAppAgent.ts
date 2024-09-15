import AndroidAppAgent from "./AndroidAppAgent";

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
    if (await this.getRomAlert()) {
      await this.closeRomAlert();
    }

    // @todo Implement screen open in 3.0.0 version.
    return await this.findElement('resourceId("com.whatsapp:id/next_button")', 5000);
  }

  async getWelcomeEulaScreen() {
    if (await this.getRomAlert()) {
      await this.closeRomAlert();
    }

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
    if (await this.getRomAlert()) {
      await this.closeRomAlert();
    }

    return await this.elementClick('resourceId("com.whatsapp:id/eula_accept")', 5000);
  }

  async pressDotsButtonOnThePhoneNumberScreen() {
    return await this.elementClick('resourceId("com.whatsapp:id/menuitem_overflow")', 5000);
  }

  async pressLinkAsCompanionDeviceButtonOnThePhoneNumberScreen() {
    return await this.elementClick('text("Link as companion device")', 5000);
  }

  async pressMessageButtonOnTheChatsScreen() {
    if (await this.getRomAlert()) {
      await this.closeRomAlert();
    }

    return await this.elementClick('resourceId("com.whatsapp:id/fab")', 5000);
  }

  async pressSearchButtonOnTheSelectContactScreen() {
    return await this.elementClick('resourceId("com.whatsapp:id/menuitem_search")', 5000);
  }

  async pressContinueButtonOnTheLogoutScreen() {
    return await this.elementClick('resourceId("com.whatsapp:id/continue_button")', 5000);
  }

  async getLoggedOutScreen() {
    if (await this.getRomAlert()) {
      await this.closeRomAlert();
    }

    return await this.findElement('resourceId("com.whatsapp:id/post_logout_title")', 5000)
  }

  async getChatsScreen() {
    if (await this.getRomAlert()) {
      await this.closeRomAlert();
    }
    // @todo Implement screen open in 3.0.0 version.
    return await this.findElement('resourceId("com.whatsapp:id/fab")', 5000);
  }

  async pressNextButtonOnTheWelcomeLanguageScreen() {
    return await this.elementClick('resourceId("com.whatsapp:id/next_button")', 5000);
  }

  async getDisappearingMessagesScreen() {
    return await this.findElement('resourceId("com.whatsapp:id/ephemeral_nux_title")', 5000);
  }

  async pressOkButtonOnTheDisappearingMessagesScreen() {
    return await this.elementClick('resourceId("com.whatsapp:id/ephemeral_nux_ok")', 5000);
  }

}

export default WhatsappAndroidAppAgent;