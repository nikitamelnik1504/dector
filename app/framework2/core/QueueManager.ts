import QueueStorage from "./QueueStorage";
import Queue from "./Queue";
import JobManager from "./JobManager";

/**
 * @todo Implement the 3-type queue in 4.0.0 version.
 */
class QueueManager {

  private storage: QueueStorage;

  private jobManager: JobManager;

  private queues: Array<Queue> = [];

  constructor(storage: QueueStorage, jobManager: JobManager) {
    this.storage = storage;
    this.jobManager = jobManager;
  }

  static async init(jobManager: JobManager) {
    const storage = await QueueStorage.initialize();
    const instance = new QueueManager(storage, jobManager);

    const records = await instance.storage.readAll();
    for (const record of records) {
      const queue = new Queue(record.id, record.status);
      for (const job_id of record.jobs) {
        const job = instance.jobManager.get(job_id!)!;
        queue.jobs.push(job);
      }
      await instance.add(queue);
    }

    /**
     * Autorun.
     */
    for (const queue of instance.queues) {
      instance.run(queue.id!);
    }

    return instance;
  }

  async add(queue: Queue) {
    let storage_record;

    if (queue.id === null) {
      storage_record = await this.storage.insert();
    } else {
      storage_record = await this.storage.read(queue.id);
      if (storage_record === null) {
        throw new Error();
      }
    }

    queue.id = storage_record.id;
    queue.status = storage_record.status;

    this.queues.push(queue);

    return queue;
  }

  get(id: string): Queue | null { // @todo Replace <any> with <QueueSchema>.
    return this.queues.find(queue => queue.id === id) !== undefined ? <Queue>this.queues.find(queue => queue.id === id) : null;
  }

  async update(queue: Queue) {
    let index = this.queues.findIndex(queue => queue.id == queue.id);

    const job_ids = [];
    for (const job of queue.jobs) {
      job_ids.push(job.id);
    }

    // @ts-ignore
    await this.storage.update({id: queue.id!, status: queue.status, jobs: job_ids});

    this.queues[index] = queue;
  }

  async run(id: string) {
    const queue = this.get(id)
    if (queue === null) {
      throw new Error();
    }

    for (const job of queue.jobs) {
      await this.jobManager.load(job.id!);
    }
  }

}

export default QueueManager;