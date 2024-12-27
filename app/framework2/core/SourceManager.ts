import SourceStorage from "./SourceStorage";
import SourceTypesLoader from "./SourceTypesLoader";
import SourceFactory from "./SourceFactory";
import Source from "./Source";

class SourceManager {

  storage: SourceStorage;

  sources: Array<Source> = [];

  public factory: SourceFactory;

  constructor(storage: SourceStorage, factory: SourceFactory) {
    this.storage = storage;
    this.factory = factory;
  }

  static async init() {
    const typesLoader = await SourceTypesLoader.init();
    const storage = await SourceStorage.initialize();
    const factory = new SourceFactory(typesLoader);

    const instance = new SourceManager(storage, factory);
    for (const sourceRecord of await instance.storage.readAll()) {
      await instance.add(await instance.factory.create(sourceRecord));
    }

    return instance;
  }

  async add(source: Source) {
    let storage_record;

    if (source.id === null) {
      storage_record = await this.storage.insert(source.toDataObject());
      source.id = storage_record.id;
    } else {
      // @todo Critical! Compare job from storage and passed via arg. They must be identical.
      storage_record = await this.storage.read(source.id);
      if (storage_record === null) {
        throw new Error();
      }
    }

    this.sources.push(source);

    return source;
  }

  get(id: string): Source | null {
    return this.sources.find(source => source.id === id) !== undefined ? <Source>this.sources.find(source => source.id === id) : null;
  }

}

export default SourceManager;