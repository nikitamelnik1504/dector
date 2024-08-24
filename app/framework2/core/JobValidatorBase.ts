import Job from "./Job";

abstract class JobValidatorBase {

  protected job: Job;

  constructor(job: Job) {
    this.job = job;
  }

  validate(): true {
    return true;
  }
}

export default JobValidatorBase;