const { remote } = require('webdriverio');

async function getRemote() {
  const driver = await remote({
    path: '/',
    port: 4723,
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
      'appium:uiautomator2ServerLaunchTimeout': 6000000
    }
  });
  try {
    await driver.execute('mobile: activateApp', {appId: 'com.whatsapp'});
    console.log('Initialized');
  } catch { }

  return driver;
}

module.exports = {
  getRemote
}
