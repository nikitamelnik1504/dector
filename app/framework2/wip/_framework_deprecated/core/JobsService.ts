import AutoriaWhatsappTarasJob from "../custom/Job/AutoriaWhatsappTarasJob";

class JobsService {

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