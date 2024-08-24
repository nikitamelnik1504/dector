import Job from "./Job";
import JobTypesLoader from "./JobTypesLoader";

class JobFactory {

  private typesLoader: JobTypesLoader;

  constructor(typesLoader: JobTypesLoader) {
    this.typesLoader = typesLoader;
  }

  async create(data: {id?: string, name: string, type: string, properties: Record<any, any>}): Promise<Job> {
    // @ts-ignore
    const jobDefinition = new (this.typesLoader.load(data.type))();

    return new Job(jobDefinition, data.name, data.properties, data.id);
  }

  getTypes() {
    return this.typesLoader.jobTypes;
  }

}

export default JobFactory;