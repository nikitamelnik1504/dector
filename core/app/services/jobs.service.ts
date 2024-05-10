const fs = require("fs").promises;
const USERS_FILE = require.main?.path + '/db/users.json';
const JOBS_FILE = require.main?.path + '/db/jobs.json';

const {ChatterService, ChatterError} = require('./chatter.service');
const ParserService = require('./parser.service');

/**
 * @todo Update the method names of the JobsService and review architecture in 3.0.0 version.
 */
class JobsService {

  static async initialize() {
    const service = new JobsService();
    await service.loadJobsForAllUsers();
    return service;
  }

  protected async loadJobsForAllUsers() {
    const users = JSON.parse(await fs.readFile(USERS_FILE, {encoding: 'utf8'}));

    for (const user of users) {
      (new JobsManager(user)).runJobs();
    }
  }

  async getJobs(userId: number) {
    const jobs = JSON.parse(await fs.readFile(JOBS_FILE, {encoding: 'utf8'}));
    return jobs.filter((value: any) => value.user === userId);
  }

  addAutoRiaWhatsappTarasJob(userId: number, config: any) {
    const job = new AutoriaWhatsappTarasJob();

    job.setTransportType(config.transport_type);
    job.setTransportBrand(config.transport_brand);
    job.setTransportMinYear(config.transport_year_from);
    job.setTransportMaxYear(config.transport_year_to);
    job.setOfferSortType(config.offer_sort_by);
    job.setOfferDatePublishedBefore(config.offer_date_published_before);
    job.setOfferStatus(config.offer_status);
    job.setOffersCountPerPage(config.offers_count_per_page);
    job.setSellerType(config.seller_type);
    job.setMessageToSeller(config.message_to_seller);

    (new JobsManager(userId)).addJob(job);
  }

}

class JobsManager {

  userId;

  constructor(userId: number) {
    this.userId = userId;
  }

  async addJob(job: Job) {
    const jobs = JSON.parse(await fs.readFile(JOBS_FILE, {encoding: 'utf8'}));
    // @todo Implement job type in 3.0.0 version.
    jobs.push({config: job.config, user: this.userId, status: "pending"});
    await fs.writeFile(JOBS_FILE, JSON.stringify(jobs), {encoding: 'utf8'})

    // If job with 0 status matches only 1 time - execute runJobs() (cause jobs is not running).
    if (jobs.filter((value: Record<any, any>) => value.status === "pending").length === 1) {
      this.runJobs();
    }
  }

  getJob(id: unknown) {
  }

  async runJobs(): Promise<void> {
    const jobs = JSON.parse(await fs.readFile(JOBS_FILE, {encoding: 'utf8'}));
    // @todo Implement jobs filtering by the user id in 3.0.0 version.
    for (const job of jobs) {
      if (job.status === 'pending') {
        job.status = 'running';

        try {
          // @todo Implement job type check in 3.0.0 version.
          await (new AutoriaWhatsappTarasJob(job.config)).run();
          job.status = 'completed';
        } catch (error) {
          console.error(error);
          job.status = 'failed';
        }

        await fs.writeFile(JOBS_FILE, JSON.stringify(jobs), {encoding: 'utf8'});

        // @todo Promise.then() implementation ?
        return await this.runJobs();
      }
    }
  }

}

interface JobInterface {
  run(): void;
}

abstract class Job implements JobInterface {

  abstract config: any;

  abstract run(): void;
}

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

module.exports = JobsService
