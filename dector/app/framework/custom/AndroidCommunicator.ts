import AndroidDeviceAgent from "./AndroidDeviceAgent";

const fs = require("fs").promises;

const DECTOR_FILE = require.main?.path + '/db/dector.json';

class AndroidCommunicator {

  deviceAgent?: AndroidDeviceAgent;
  userId;

  constructor(userId: number) {
    this.userId = userId;
  }

  /**
   * @todo Implement DeviceAgent error type in 3.0.0.
   */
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

export default AndroidCommunicator;