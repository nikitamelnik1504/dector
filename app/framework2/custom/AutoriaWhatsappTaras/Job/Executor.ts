import JobExecutorBase from "../../../core/JobExecutorBase";
import Job from "../../../core/Job";

class Executor extends JobExecutorBase {
  async continue(): Promise<Job> {
    return this.job;
  }

  async pause(): Promise<Job> {
    return this.job;
  }

  async start(): Promise<Job> {
    this.job.status = 'completed';
    return this.job;
  }

  async stop(): Promise<Job> {
    return this.job;
  }
}

export default Executor;