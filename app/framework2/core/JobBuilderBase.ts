import JobDefinitionBase from "./JobDefinitionBase";
import Job from "./Job";

abstract class JobBuilderBase {

  protected definition: JobDefinitionBase;

  constructor(definition: JobDefinitionBase) {
    this.definition = definition;
  }

  build(values: unknown): Job {
    return new Job(this.definition, 'Placeholder, please change it.', {});
  }
}

export default JobBuilderBase