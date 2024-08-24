import {readFile, writeFile} from "node:fs/promises";
import * as crypto from "node:crypto";

const SOURCES_FILE = require.main?.path + '/app/framework2/files/database/sources.json';

class SourceStorage {

  public static async initialize() {
    try {
      await readFile(SOURCES_FILE, {encoding: 'utf8'});
    } catch (error) {
      await writeFile(SOURCES_FILE, JSON.stringify([]), {encoding: 'utf8'});
    }

    return new SourceStorage();
  }

  async insert(data: Record<any, any>): Promise<SourceSchema> {
    const sources = await this.readAll();

    data.id = crypto.randomUUID();

    sources.push(<SourceSchema>data);

    await writeFile(SOURCES_FILE, JSON.stringify(sources), {encoding: 'utf8'});

    return <SourceSchema>data;
  }

  async read(id: string) {
    const sources = await this.readAll();
    const matchedSource = sources.filter((source: SourceSchema) => source.id === id);
    return matchedSource.length !== 0 ? matchedSource[0] : null;
  }

  async readAll(): Promise<Array<SourceSchema>> {
    return JSON.parse(await readFile(SOURCES_FILE, {encoding: 'utf8'}));
  }

}

type SourceSchema = {
  id: string,
  name: string,
  type: string,
  status: string,
  properties: Record<any, any>
}

export default SourceStorage;