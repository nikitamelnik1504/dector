import {readFile, writeFile} from "node:fs/promises";

const JOBS_FILE = require.main?.path + '/app/framework/files/database/jobs.json';

type JobStorageData = {
  id: string,
  name: string,
  uid: number,
  type: string,
  status: null | "running" | "pending" | "completed" | "failed",
  properties: Record<any, any>
};

/**
 * Responsible for where to place the Jobs data. Provides a CRUD actions.
 */
class JobsStorage {

  static async initialize() {
    try {
      await readFile(JOBS_FILE, {encoding: 'utf8'});
    } catch (error) {
      await writeFile(JOBS_FILE, JSON.stringify([]), {encoding: 'utf8'});
    }

    return new JobsStorage();
  }

  async insertJob(data: Omit<JobStorageData, 'id'>) {
    try {
      const jobs = JSON.parse(await readFile(JOBS_FILE, {encoding: 'utf8'}));
      jobs.push({id: crypto.randomUUID(), ...data});
      await writeFile(JOBS_FILE, JSON.stringify(jobs), {encoding: 'utf8'});
    } catch (error) {
      console.error(error);
    }
  }

  async deleteJob(id: string) {
    try {
      const jobs = JSON.parse(await readFile(JOBS_FILE, {encoding: 'utf8'}));
      const updatedJobs = jobs.filter((job: JobStorageData) => job.id !== id);
      await writeFile(JOBS_FILE, JSON.stringify(updatedJobs), {encoding: 'utf8'});
    } catch (error) {
      console.error(error);
    }
  }

  updateJob(id: number) {
  }

  async readJob(id: string) {
    try {
      const jobs = JSON.parse(await readFile(JOBS_FILE, {encoding: 'utf8'}));
      const matchedJobs = jobs.filter((job: JobStorageData) => job.id === id);
      return matchedJobs ? matchedJobs[0] : null;
    } catch (error) {
      console.error(error);
    }
  }

  async readAllJobs() {
    try {
      return JSON.parse(await readFile(JOBS_FILE, {encoding: 'utf8'}));
    } catch (error) {
      console.error(error);
    }
  }
}

export default JobsStorage;