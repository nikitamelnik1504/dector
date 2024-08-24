import {readFile, writeFile} from "node:fs/promises";
import * as crypto from "node:crypto";

const USER_FILE = require.main?.path + '/app/user.json';

class UserManager {

  static async initialize() {
    try {
      await readFile(USER_FILE, {encoding: 'utf8'});
    } catch (error) {
      await writeFile(USER_FILE, JSON.stringify([]), {encoding: 'utf8'});
    }

    return new UserManager();
  }

  async create(firstName: string, lastName: string) {
    const db_file = await readFile(USER_FILE, {encoding: 'utf8'});
    const db: Array<User> = JSON.parse(db_file);
    db.push(<User>{
      id: crypto.randomUUID(),
      first_name: firstName,
      last_name: lastName,
      queues: [],
      sources: [],
    })
    await writeFile(USER_FILE, JSON.stringify(db), {encoding: 'utf8'});
  }

  async get(id: string) {
    const db_file = await readFile(USER_FILE, {encoding: 'utf8'});
    const db: Array<User> = JSON.parse(db_file);
    return db.filter((value: any) => value.id === id).length === 0 ? null : db.filter((value: any) => value.id === id)[0];
  }

  remove(id: string) {
  }

  async grantAccessToQueue(id: string, queueId: string) {
    const db_file = await readFile(USER_FILE, {encoding: 'utf8'});
    const db: Array<User> = JSON.parse(db_file);
    const index = db.findIndex(record => record.id === id);
    if (index === -1) {
      throw new Error();
    }
    db[index] = {...db[index], queues: [...db[index].queues, queueId]}
    await writeFile(USER_FILE, JSON.stringify(db), {encoding: 'utf8'});
  }

  async getQueues(id: string): Promise<Array<string>> {
    const db_file = await readFile(USER_FILE, {encoding: 'utf8'});
    const db: Array<User> = JSON.parse(db_file);
    const index = db.findIndex(record => record.id === id);
    if (index === -1) {
      throw new Error();
    }
    return db[index].queues;
  }

  async getSources(id: string) {
    const db_file = await readFile(USER_FILE, {encoding: 'utf8'});
    const db: Array<User> = JSON.parse(db_file);
    const index = db.findIndex(record => record.id === id);
    if (index === -1) {
      throw new Error();
    }
    return db[index].sources;
  }
}

type User = {
  id: string;
  first_name: string;
  last_name: string;
  queues: Array<string>,
  sources: Array<string>
}

module.exports = UserManager;