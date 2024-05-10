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

export default AndroidAppAgent;