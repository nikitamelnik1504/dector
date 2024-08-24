import JobStorage from "./JobStorage";
import JobTypesLoader from "./JobTypesLoader";
import Job from "./Job";
import JobFactory from "./JobFactory";

class JobManager {

  private storage: JobStorage;

  public factory: JobFactory;

  public jobs: Array<Job> = [];

  constructor(storage: JobStorage, factory: JobFactory) {
    this.storage = storage;
    this.factory = factory;
  }

  static async init() {
    const typesLoader = await JobTypesLoader.init();
    const storage = await JobStorage.initialize();
    const factory = new JobFactory(typesLoader);

    const instance = new JobManager(storage, factory);
    for (const jobRecord of await instance.storage.readAll()) {
      await instance.add(await instance.factory.create(jobRecord));
    }

    return instance;
  }

  async add(job: Job) {
    let storage_record;

    if (job.id === null) {
      storage_record = await this.storage.insert(job.toDataObject());
    } else {
      // @todo Critical! Compare job from storage and passed via arg. They must be identical.
      storage_record = await this.storage.read(job.id);
      if (storage_record === null) {
        throw new Error();
      }
    }

    job.id = storage_record.id;
    job.status = storage_record.status;

    this.jobs.push(job);

    return job;
  }

  async update(job: Job) {
    const storage_record = await this.storage.read(job.id!);
    if (storage_record === null) {
      throw new Error();
    }

    // @ts-ignore
    await this.storage.update(job.id!, job.toDataObject());

    return job;
  }

  get(id: string): Job | null {
    return this.jobs.find(job => job.id === id) !== undefined ? <Job>this.jobs.find(job => job.id === id) : null;
  }

}

export default JobManager;