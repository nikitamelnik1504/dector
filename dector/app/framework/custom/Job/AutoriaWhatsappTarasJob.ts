import Job from "../../core/Job";
const ChatterService = require("../../core/ChatterService");
const ParserService = require('../../core/ParserService');

const fs = require("fs").promises;

class AutoriaWhatsappTarasJob extends Job {

  static schema = {
    transport_type: null,
    transport_brand: null,
    transport_year_from: null,
    transport_year_to: null,
    offer_sort_by: null,
    offer_date_published_before: null,
    offer_status: null,
    offers_count_per_page: null,
    seller_type: null,
    message_to_seller: null
  };

  config;

  constructor(config?: any) {
    super();
    this.config = config ? config : AutoriaWhatsappTarasJob.schema;
  }

  setTransportType(type: string) {
    this.config.transport_type = type;
  }

  setTransportBrand(brand: string) {
    this.config.transport_brand = brand;
  }

  setTransportMinYear(year: number) {
    this.config.transport_year_from = year;
  }

  setTransportMaxYear(year: number) {
    this.config.transport_year_to = year;
  }

  setOfferSortType(sort_type: string) {
    this.config.offer_sort_by = sort_type;
  }

  setOfferDatePublishedBefore(date_before: string) {
    this.config.offer_date_published_before = date_before;
  }

  setOfferStatus(status: string) {
    this.config.offer_status = status;
  }

  setOffersCountPerPage(count: number) {
    this.config.offers_count_per_page = count;
  }

  setSellerType(type: string) {
    this.config.seller_type = type;
  }

  setMessageToSeller(message: string) {
    this.config.message_to_seller = message;
  }

  async run() {
    // @todo Replace 0 user id by real in 3.0.0 version.
    const parser = (new ParserService().getAutoriaParser(0));
    // @todo Replace 0 user id by real in 3.0.0 version.
    const chatter = (new ChatterService()).getWhatsappChatter(0);

    let phone_numbers;
    try {
      phone_numbers = await parser.getSellersPhoneNumbers(this.config);
    } catch (error) {
      throw error;
    }
    console.log('Check phone numbers:');
    console.log(phone_numbers);

    const used_phone_numbers: Array<string> = JSON.parse(await fs.readFile(require.main?.path + '/db/autoria_taras_phones.json', {encoding: 'utf8'}));
    chatter.setMessage(this.config.message_to_seller);
    for (const phone_number of phone_numbers) {
      if (used_phone_numbers.includes(phone_number)) {
        continue;
      }

      chatter.setReceiver(phone_number);
      try {
        await chatter.sendMessage();
        used_phone_numbers.push(phone_number);
        // @todo Separate try-catch blocks for a files write procedure.
        await fs.writeFile(require.main?.path + '/db/autoria_taras_phones.json', JSON.stringify(used_phone_numbers), {encoding: 'utf8'})
      } catch (error) {
        throw error;
      }
    }
  }
}

export default AutoriaWhatsappTarasJob;