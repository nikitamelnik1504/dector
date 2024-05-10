const express = require('express');
const router = express.Router();

class WhatsappService {
  driver;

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
}

const service = new WhatsappService();

router.get('/checkInterestedStatus', async (req, res) => {
  await service.checkInterestedStatus().then(
    result => res.send(result)
  );
});

module.exports = router
