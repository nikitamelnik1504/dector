import Job from "./Job";
import AutoriaWhatsappTarasJob from "../custom/Jobs/AutoriaWhatsappTarasJob";

const fs = require("fs").promises;

const JOBS_FILE = require.main?.path + '/db/jobs.json';

/**
 * Jobs manager allows you to add/remove/read/run jobs.
 *
 * @todo Remove dependencies to custom Jobs and make the manager independent.
 */
class JobsManager {

  userId;

  constructor(userId: number) {
    this.userId = userId;
  }

  async addJob(job: Job) {
    const jobs = JSON.parse(await fs.readFile(JOBS_FILE, {encoding: 'utf8'}));
    // @todo Implement job type in 3.0.0 version.
    jobs.push({config: job.config, user: this.userId, status: "pending"});
    await fs.writeFile(JOBS_FILE, JSON.stringify(jobs), {encoding: 'utf8'})

    // If job with 0 status matches only 1 time - execute runJobs() (cause jobs is not running).
    if (jobs.filter((value: Record<any, any>) => value.status === "pending").length === 1) {
      this.runJobs();
    }
  }

  getJob(id: unknown) {
  }

  async runJobs(): Promise<void> {
    const jobs = JSON.parse(await fs.readFile(JOBS_FILE, {encoding: 'utf8'}));
    // @todo Implement jobs filtering by the user id in 3.0.0 version.
    for (const job of jobs) {
      if (job.status === 'pending') {
        job.status = 'running';

        try {
          // @todo Implement job type check in 3.0.0 version.
          await (new AutoriaWhatsappTarasJob(job.config)).run();
          job.status = 'completed';
        } catch (error) {
          console.error(error);
          job.status = 'failed';
        }

        await fs.writeFile(JOBS_FILE, JSON.stringify(jobs), {encoding: 'utf8'});

        // @todo Promise.then() implementation ?
        return await this.runJobs();
      }
    }
  }

}

export default JobsManager;