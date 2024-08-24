import Job from "./Job";
import JobTypesLoader from "./JobTypesLoader";

class JobFactory {

  private typesLoader: JobTypesLoader;

  constructor(typesLoader: JobTypesLoader) {
    this.typesLoader = typesLoader;
  }

  async create(data: {id?: string, name?: string, type: string, properties: Record<any, any>}): Promise<Job> {
    // @ts-ignore
    const jobDefinition = new (this.typesLoader.load(data.type))();

    // @todo Implement Properties caching when data.id set.
    const job = await jobDefinition.build(data);

    if (data.id !== undefined) {
      job.id = data.id;
    }

    await job.validate();

    return job;
  }

}

export default JobFactory;