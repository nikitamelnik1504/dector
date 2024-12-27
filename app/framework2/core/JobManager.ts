import JobStorage from "./JobStorage";
import JobTypesLoader from "./JobTypesLoader";
import Job from "./Job";
import JobFactory from "./JobFactory";
import SourceManager from "./SourceManager";

class JobManager {

  private storage: JobStorage;

  public factory: JobFactory;

  public jobs: Array<Job> = [];

  public sourceManager: SourceManager;

  constructor(storage: JobStorage, factory: JobFactory, sourceManager: SourceManager, destinationManager?: any) {
    this.storage = storage;
    this.factory = factory;
    this.sourceManager = sourceManager;
  }

  static async init(sourceManager: SourceManager, destinationManager?: any) {
    const typesLoader = await JobTypesLoader.init();
    const storage = await JobStorage.initialize();
    const factory = new JobFactory(typesLoader);

    const instance = new JobManager(storage, factory, sourceManager, destinationManager);
    for (const jobRecord of await instance.storage.readAll()) {
      await instance.add(await instance.factory.create(jobRecord));
    }

    return instance;
  }

  async add(job: Job) {
    let storage_record;

    if (job.id === null) {
      storage_record = await this.storage.insert(job.toDataObject());
      job.id = storage_record.id;
    } else {
      // @todo Critical! Compare job from storage and passed via arg. They must be identical.
      storage_record = await this.storage.read(job.id);
      if (storage_record === null) {
        throw new Error();
      }
    }

    /**
     * @todo Implement "building" status and make job.build() async.
     * @todo Pass build params from storage, if it's exist, to build().
     */

    job = new (job.definition.builder)(job).build();

    new (job.definition.validator)(job).validate();

    job.source = this.sourceManager.get(storage_record.source)!;

    job.status = storage_record.status;

    // @todo Replace storage_record.status with job.status.
    await this.storage.update(job.id!, { properties: job.properties, name: job.name, status: storage_record.status, source: storage_record.source })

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

  async getProperties(type: string) {
    const job = await this.factory.create({name: '', type, properties: {}});
    return new (job.definition.builder)(job).getProperties();
  }

  async load(id: string) {
    let job = this.get(id)!;
    const source = this.sourceManager.get(<string>job.source!.id)!;
    const source_executor = new (source.definition.executor)(source);
    const executor = new (job.definition.executor)(job, source_executor);
    await this.update(await executor.execute());
  }

}

export default JobManager;