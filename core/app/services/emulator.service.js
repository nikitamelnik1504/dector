const ANDROID_SERVER_ADDRESS = process.env.ANDROID_SERVER_ADDRESS;

class EmulatorService {
  getEmulator() {
    return new AndroidEmulator(ANDROID_SERVER_ADDRESS);
  }
}

class AndroidEmulator {

  address;

  constructor(address) {
    this.address = address;
  }

  async getBootStatus() {
    let status;

    try {
      const responseBody = await fetch(this.address + '/status')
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
      const responseBody = await fetch(this.address + '/screenshot').then(result => result.json());
      screenshot_path = responseBody.screenshot_path;
    } catch (error) {
      screenshot_path = false;
    }

    return screenshot_path;
  }

  async resetAppData(app_id) {
    // @todo Implement app_id arg in 3.0.0 version.
    try {
      await fetch(this.address + '/whatsapp/resetData');
    } catch (error) {
      return false;
    }
    return true;
  }

}

module.exports = EmulatorService;