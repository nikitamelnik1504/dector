import SourceTypesLoader from "./SourceTypesLoader";
import Source from "./Source";

class SourceFactory {

  private typesLoader: SourceTypesLoader;

  constructor(typesLoader: SourceTypesLoader) {
    this.typesLoader = typesLoader;
  }

  async create(data: {id?: string, name: string, type: string, properties: Record<any, any>}): Promise<Source> {
    // @ts-ignore
    const sourceDefinition = new (this.typesLoader.load(data.type))();
    return new Source(sourceDefinition, data.name, data.properties, data.id);
  }
}

export default SourceFactory;