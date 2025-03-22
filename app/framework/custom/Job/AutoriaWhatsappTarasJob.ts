import Job from "../../core/Job";
import * as path from "node:path";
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
    const parser = new ParserService().getAutoriaParser(0);

    let phone_numbers;

    try {
      phone_numbers = await parser.getSellersPhoneNumbers(this.config);
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      } else {
        throw new Error(String(error));
      }
    }

    console.log('Check phone numbers:');
    console.log(phone_numbers);

    const dbPath = require.main?.path + '/db';
    const usedPhonesPath = path.join(dbPath, 'autoria_taras_phones.json');
    const parsedNumbersPath = path.join(dbPath, 'parsed_numbers.json');

    // Створюємо папку, якщо вона не існує
    try {
      await fs.mkdir(dbPath, { recursive: true });
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      } else {
        throw new Error(String(error));
      }
    }

    let used_phone_numbers: Array<string> = [];
    try {
      used_phone_numbers = JSON.parse(
          await fs.readFile(usedPhonesPath, { encoding: 'utf8' })
      );
    } catch (error) {
      if (error instanceof Error) {
        if ((error as any).code !== 'ENOENT') {
          throw error;
        }
      } else {
        throw new Error(String(error));
      }
    }

    let parsed_numbers: Record<string, Array<{ phoneNumber: string, url: string }>> = {};
    try {
      parsed_numbers = JSON.parse(await fs.readFile(parsedNumbersPath, { encoding: 'utf8' }));
    } catch (error) {
      if (error instanceof Error) {
        if ((error as any).code !== 'ENOENT') {
          throw error;
        }
      } else {
        throw new Error(String(error));
      }
    }

    let new_phone_numbers: Array<{ phoneNumber: string, url: string }> = [];
    for (const phone_number of phone_numbers) {
      if (!used_phone_numbers.includes(phone_number.phoneNumber)) {
        used_phone_numbers.push(phone_number.phoneNumber);
        new_phone_numbers.push({ phoneNumber: phone_number.phoneNumber, url: phone_number.url });
      }
    }

    // Оновлюємо основний список номерів
    try {
      await fs.writeFile(
          usedPhonesPath,
          JSON.stringify(used_phone_numbers, null, 2),
          { encoding: 'utf8' }
      );
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      } else {
        throw new Error(String(error));
      }
    }

    // Додаємо нові номери до parsed_numbers.json
    if (new_phone_numbers.length > 0) {
      // Знаходимо перший доступний ідентифікатор (0, 1, 2 ...)
      let jobId = 0;
      while (parsed_numbers.hasOwnProperty(jobId.toString())) {
        jobId++;
      }

      // Додаємо нові номери за знайденим jobId
      parsed_numbers[jobId.toString()] = new_phone_numbers;

      try {
        await fs.writeFile(
            parsedNumbersPath,
            JSON.stringify(parsed_numbers, null, 2),
            { encoding: 'utf8' }
        );
      } catch (error) {
        if (error instanceof Error) {
          throw error;
        } else {
          throw new Error(String(error));
        }
      }

      console.log(`Added ${new_phone_numbers.length} new phone numbers under jobId ${jobId}`);
    } else {
      console.log('No new phone numbers found.');
    }
  }


}

export default AutoriaWhatsappTarasJob;