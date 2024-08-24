import Job from "./Job";

abstract class JobBuilderBase {

  protected job: Job;

  constructor(job: Job) {
    this.job = job;
  }

  getProperties(): Array<string> {
    return [];
  }

  build(values?: Record<any, any>): Job {
    return this.job;
  }
}

export default JobBuilderBase