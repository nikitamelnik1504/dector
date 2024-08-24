import fs from "node:fs";
import path from "node:path";
import SourceDefinitionBase from "./SourceDefinitionBase";

const CUSTOM_FOLDER = require.main?.path + '/app/framework2/custom';

class SourceTypesLoader {

  sourceTypes : Record<string, SourceDefinitionBase> = {};

  public static async init() {
    const constructor = new SourceTypesLoader();

    const custom_files = fs.readdirSync(CUSTOM_FOLDER);
    // @ts-ignore
    const custom_directories = custom_files.filter(file => fs.statSync(path.join(CUSTOM_FOLDER, file)).isDirectory());

    for (const custom_directory of custom_directories) {
      const source_namespace = CUSTOM_FOLDER + '/' + custom_directory + '/Source';

      try {
        const definition = require(source_namespace + '/Definition').default;
        constructor.sourceTypes[definition.id] = definition;
      } catch (error) {
        console.log(error);
      }
    }

    return constructor;
  }

  public load(type: string): SourceDefinitionBase {
    if (!(type in this.sourceTypes)) {
      throw Error();
    }

    return this.sourceTypes[type];
  }

}

export default SourceTypesLoader;