const fs = require('node:fs');
const path = require('node:path');

import JobDefinitionBase from "./JobDefinitionBase";

const CUSTOM_FOLDER = require.main?.path + '/app/framework2/custom';

class JobTypesLoader { // @todo It should be "final" class. I don't know typescript :_)

  jobTypes : Record<string, JobDefinitionBase> = {};

  /**
   * Reads all defined job types.
   *
   * @todo Implement
   */
  public static async init() {
    const constructor = new JobTypesLoader();

    const custom_files = fs.readdirSync(CUSTOM_FOLDER);
    // @ts-ignore
    const custom_directories = custom_files.filter(file => fs.statSync(path.join(CUSTOM_FOLDER, file)).isDirectory());

    for (const custom_directory of custom_directories) {
      const job_namespace = CUSTOM_FOLDER + '/' + custom_directory + '/Job';

      try {
        const definition = require(job_namespace + '/Definition').default;
        constructor.jobTypes[definition.id] = definition;
      } catch (error) {
        console.log(error);
      }
    }

    return constructor;
  }

  loadAll() {
  }

  /**
   * Check for job existence of a specific type and returns it if it is.
   */
  public load(type: string): JobDefinitionBase {
    if (!(type in this.jobTypes)) {
      throw Error();
    }

    return this.jobTypes[type];
  }

}

export default JobTypesLoader;
