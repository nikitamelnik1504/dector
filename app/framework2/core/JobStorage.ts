import {readFile, writeFile} from "node:fs/promises";
import * as crypto from "node:crypto";

const JOBS_FILE = require.main?.path + '/app/framework2/files/database/jobs.json';

class JobStorage {

  static async initialize() {
    try {
      await readFile(JOBS_FILE, {encoding: 'utf8'});
    } catch (error) {
      await writeFile(JOBS_FILE, JSON.stringify([]), {encoding: 'utf8'});
    }

    return new JobStorage();
  }

  async insert(data: Record<any, any>): Promise<JobSchema> {
    const jobs = JSON.parse(await readFile(JOBS_FILE, {encoding: 'utf8'}));

    data.id = crypto.randomUUID();
    data.status = 'created';

    jobs.push(data);

    await writeFile(JOBS_FILE, JSON.stringify(jobs), {encoding: 'utf8'});

    return <JobSchema>data;
  }

  async delete(id: string) {
    try {
      const jobs = JSON.parse(await readFile(JOBS_FILE, {encoding: 'utf8'}));
      const updatedJobs = jobs.filter((job: JobSchema) => job.id !== id);
      await writeFile(JOBS_FILE, JSON.stringify(updatedJobs), {encoding: 'utf8'});
    } catch (error) {
      console.error(error);
    }
  }

  async update(id: string, data: Omit<JobSchema, 'id' | 'type'>) {
    const jobs = await this.readAll();
    let index = jobs.findIndex(record => record.id == id);
    for (const property_key in data) {
      // @ts-ignore
      jobs[index][property_key] = data[property_key];
    }
    await writeFile(JOBS_FILE, JSON.stringify(jobs), {encoding: 'utf8'});
  }

  async read(id: string): Promise<JobSchema | null> {
    const jobs = JSON.parse(await readFile(JOBS_FILE, {encoding: 'utf8'}));
    const matchedJobs = jobs.filter((job: JobSchema) => job.id === id);
    return matchedJobs.length !== 0 ? matchedJobs[0] : null;
  }

  async readAll(): Promise<Array<JobSchema>> {
    return JSON.parse(await readFile(JOBS_FILE, {encoding: 'utf8'}));
  }
}

type JobSchema = {
  id: string,
  name: string,
  type: string,
  status: "created" | "running" | "paused" | "stopped" | "completed" | "failed",
  properties: Record<any, any>,
  source: string
};

export default JobStorage;