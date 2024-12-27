import Job from "./Job";
import SourceExecutorBase from "./SourceExecutorBase";

abstract class JobExecutorBase {

  protected job: Job;

  protected sourceExecutor: SourceExecutorBase;

  constructor(job: Job, sourceExecutor: SourceExecutorBase) {
    this.job = job;
    this.sourceExecutor = sourceExecutor;
  }

  async execute(): Promise<Job> {
    switch (this.job.status) {
      default:
      case 'created':
        this.job.status = 'running';
        return await this.start();
      case 'running':
        return await this.continue();
      case 'paused':
        return await this.pause();
      case 'stopped':
        return await this.stop();
      case 'completed':
        return this.job;
    }
  }

  abstract start(): Promise<Job>;

  abstract continue(): Promise<Job>;

  abstract pause(): Promise<Job>;

  abstract stop(): Promise<Job>;

}

export default JobExecutorBase;