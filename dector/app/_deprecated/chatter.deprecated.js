const express = require('express');
const fs = require("fs");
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

const service = new WhatsappService();

router.post('/runWhatsappSpammer', async (req, res) => {
  await service.runWhatsappSpammer(JSON.parse(req.body.clients), req.body.message).then(
    result => res.send(result)
  );
});

router.get('/checkInterestedStatus', async (req, res) => {
  await service.checkInterestedStatus().then(
    result => res.send(result)
  );
});

module.exports = router
