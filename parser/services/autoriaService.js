const puppeteer = require('puppeteer');
const fs = require('fs');

class AutoriaService {
  async isValidPhoneNumber(number) {
    const pattern = /^[\d()]+$/;
    return pattern.test(number);
  }

  async parseAutoRia(urls, browser) {
    console.log('Collecting phone numbers...');

    const page = await browser.newPage();
    const phones = [];

    let index = 0;

    mainLoop: for (let url of urls) {
      index++;
      await page.goto(url, {waitUntil: 'networkidle0', timeout: 0});
      const phoneElement = await page.$('.phone');

      if (phoneElement) {
        // const client_name = await page.evaluate(element => element.textContent, await page.$('#userInfoBlock .seller_info_name'));
        // const client_car = await page.evaluate(element => element.textContent, await page.$('.heading-cars h1.head'));
        await phoneElement.click();
        await page.waitForTimeout(4000);
        let phoneNumber = await page.$eval('.phone', element => element.textContent.trim());
        phoneNumber = phoneNumber.replace(/\s/g, "");
        if (phoneNumber !== undefined && phoneNumber !== null) {
          if (await this.isValidPhoneNumber(phoneNumber)) {
            phones.push(phoneNumber);
          }
        }
      }
    }
    return phones;
  }

  parseSearch(data = [], url = "https://auto.ria.com/uk/advanced-search/") {
    console.log('Collecting pages...')
    return new Promise(async (resolve, reject) => {
      const browser = await puppeteer.launch({args: ['--no-sandbox', '--disable-setuid-sandbox'], headless: "new"});
      const page = await browser.newPage();

      await page.goto(url, {waitUntil: 'networkidle0', timeout: 0});

      // Accept cookies.
      const acceptCookieButton = await page.$('label[for="c-notifier-close"]');
      await page.waitForTimeout(1000);
      await acceptCookieButton.click();
      await page.waitForTimeout(1000);

      // Hide the search button to make accessible all elements across the page.
      const searchResultActionBox = await page.$('.search-result')
      await page.waitForTimeout(1000);
      await searchResultActionBox.evaluate((el) => el.style.display = 'none');

      if (data.transport_type !== null) {
        const selectElement = await page.$('#at-category');
        await page.waitForTimeout(1000);
        await selectElement.focus();
        await page.waitForTimeout(1000);
        await page.keyboard.press('ArrowDown');
        await page.waitForTimeout(1000);
        await selectElement.select(data.transport_type);
      }

      if (data.transport_brand !== null) {
        const label = await page.$('label[for="autocompleteInput-brand-0"]');
        await page.waitForTimeout(1000);
        const input = await page.$('#autocompleteInput-brand-0');
        await page.waitForTimeout(1000);
        await label.click();
        await page.waitForTimeout(1000);
        await page.evaluate((e) => e.click(), label);
        await page.waitForTimeout(1000);
        await label.focus();
        await page.waitForTimeout(1000);
        await input.type(data.transport_brand, {delay: 100});
        await page.waitForTimeout(1000);
        const liElement = await input.evaluateHandle((e) => {
          return e.parentElement.querySelector('ul li')
        });
        await page.waitForTimeout(10000);
        await liElement.click();
      }

      if (data.transport_year_from !== null) {
        const selectElement = await page.$('#at_year-from');
        await page.waitForTimeout(1000);
        await selectElement.focus();
        await page.waitForTimeout(1000);
        await page.keyboard.press('ArrowDown');
        await page.waitForTimeout(1000);
        await selectElement.select(data.transport_year_from);
      }

      if (data.transport_year_to !== null) {
        const selectElement = await page.$('#at_year-to');
        await page.waitForTimeout(1000);
        await selectElement.focus();
        await page.waitForTimeout(1000);
        await page.keyboard.press('ArrowDown');
        await page.waitForTimeout(1000);
        await selectElement.select(data.transport_year_to);
      }

      if (data.offer_sort_by !== null) {
        await page.waitForTimeout(1000);
        const radioElement = await page.$(`input[name="sort[0].order"][value="${data.offer_sort_by}"]`);
        await page.waitForTimeout(5000);
        if (radioElement !== null) {
          await radioElement.click();
        }
      }

      if (data.offer_date_published_before !== null) {
        await page.waitForTimeout(1000);
        const radioElement = await page.$(`input[name="top"][value="${data.offer_date_published_before}"]`);
        await page.waitForTimeout(5000);
        if (radioElement !== null) {
          await radioElement.click();
        }
      }

      if (data.offer_status !== null) {
        await page.waitForTimeout(1000);
        const radioElement = await page.$(`input[name="sold"][value="${data.offer_status}"]`);
        await page.waitForTimeout(5000);
        if (radioElement !== null) {
          await radioElement.click();
        }
      }

      if (data.offers_count_per_page !== null) {
        await page.waitForTimeout(1000);
        const radioElement = await page.$(`input#countpage-${data.offers_count_per_page}`);
        await page.waitForTimeout(5000);
        if (radioElement !== null) {
          await radioElement.click();
        }
      }

      if (data.seller_type !== null) {
        await page.waitForTimeout(1000);
        const radioElement = await page.$(`input#sellerType-${data.seller_type}`);
        await page.waitForTimeout(5000);
        if (radioElement !== null) {
          await radioElement.click();
        }
      }

      await searchResultActionBox.evaluate((el) => el.style.display = 'block');
      await page.waitForTimeout(1000);
      const submit = await page.$('button.button.small');
      await page.waitForTimeout(1000);
      await submit.click();
      await page.waitForTimeout(10000);

      await page.$eval('#emptyResultsBlock', el => el.remove());

      // await page.screenshot({path: 'screenshot-newest.png', fullPage: true});

      if (await page.$('.item.ticket-title a')) {
        const hrefs = await page.$$eval('.item.ticket-title a', links => links.map(link => link.href));
        const phoneNumbers = await this.parseAutoRia(hrefs, browser);
        await browser.close();
        console.log('Parsing completed! Phone numbers successfully found.')
        resolve(uniq(phoneNumbers));
      } else {
        console.log('Parsing completed! Phone numbers not found.')
        resolve([]);
      }
    })
  }
}

function uniq(a) {
  var prims = {"boolean":{}, "number":{}, "string":{}}, objs = [];

  return a.filter(function(item) {
    var type = typeof item;
    if(type in prims)
      return prims[type].hasOwnProperty(item) ? false : (prims[type][item] = true);
    else
      return objs.indexOf(item) >= 0 ? false : objs.push(item);
  });
}

module.exports = AutoriaService;
