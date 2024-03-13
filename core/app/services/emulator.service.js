const ANDROID_SERVER_ADDRESS = process.env.ANDROID_SERVER_ADDRESS;

class EmulatorService {
  getAndroidEmulator() {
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
      const response = await fetch(this.address + '/status')
        .then(result => result.json());
      status = response.status;
    } catch (error) {
      status = 'emulator error';
    }

    return status;
  }

  getScreenshot() {
  }

}

module.exports = EmulatorService;