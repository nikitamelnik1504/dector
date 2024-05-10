import JobsManager from "./JobsManager";
import AutoriaWhatsappTarasJob from "../custom/Job/AutoriaWhatsappTarasJob";

const fs = require("fs").promises;

const JOBS_FILE = require.main?.path + '/db/jobs.json';
const USERS_FILE = require.main?.path + '/db/users.json';

/**
 * @todo Update the method names of the JobsService and review architecture in 3.0.0 version.
 * @todo Remove dependencies to custom Jobs and make the manager independent.
 */
class JobsService {

  static async initialize() {
    const service = new JobsService();
    await service.loadJobsForAllUsers();
    return service;
  }

  protected async loadJobsForAllUsers(): Promise<void> {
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

module.exports = JobsService;