import {readFile, writeFile} from "node:fs/promises";
import * as crypto from "node:crypto";

const QUEUE_FILE = require.main?.path + '/app/framework2/files/database/queue.json';

class QueueStorage {

  static async initialize() {
    try {
      await readFile(QUEUE_FILE, {encoding: 'utf8'});
    } catch (error) {
      await writeFile(QUEUE_FILE, JSON.stringify([]), {encoding: 'utf8'});
    }

    return new QueueStorage();
  }

  async readAll(): Promise<Array<QueueSchema>> {
    return JSON.parse(await readFile(QUEUE_FILE, {encoding: 'utf8'}));
  }

  async insert(): Promise<QueueSchema> {
    const queues = await this.readAll();

    const queueData = <QueueSchema>{
      id: crypto.randomUUID(),
      status: 'created',
      jobs: []
    };

    queues.push(queueData);

    await writeFile(QUEUE_FILE, JSON.stringify(queues), {encoding: 'utf8'});

    return <QueueSchema>queueData;
  }

  async read(id: string): Promise<QueueSchema | null> {
    const queues = await this.readAll();
    const matchedQueues = queues.filter((queue: QueueSchema) => queue.id === id);
    return matchedQueues.length !== 0 ? matchedQueues[0] : null;
  }

  async update(data: QueueSchema) {
    const queues = await this.readAll();
    let index= queues.findIndex(record => record.id == data.id);
    queues[index] = data;
    await writeFile(QUEUE_FILE, JSON.stringify(queues), {encoding: 'utf8'});
  }

}

type QueueSchema = {
  id: string,
  status: 'created' | 'running' | 'stopped',
  jobs: Array<string | null>
}

export default QueueStorage