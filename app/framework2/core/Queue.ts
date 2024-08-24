import Job from "./Job";

class Queue {

  public id: string | null; // @todo TS type.

  public status: string | null; // @todo TS type.

  public jobs: Array<Job> = [];

  // type?: string; // @todo Implement in 4.0.0 version.

  constructor(id?: string, status?: string) { // @todo Use type QueueSchema for the args.
    this.id = id ? id : null;
    this.status = status ? status : null;
  }

  addJob(job: Job) {
  }

  run() {
  }

  toDataObject() {
    return {
      id: this.id,
      status: this.status,
    };
  }

}

export default Queue;