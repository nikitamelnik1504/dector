import JobDefinitionBase from "./JobDefinitionBase";

class Job {

  /**
   * @todo Implement setters and getters.
   */
  public status?: string; // @todo Use from type.

  public id: string | null = null; // @todo Use from type.

  public name;

  public properties: Record<any, any>;

  protected definition: JobDefinitionBase;

  constructor(definition: JobDefinitionBase, name: string, properties: any) {
    this.definition = definition;
    this.name = name;
    this.properties = properties;
  }

  validate() {
    this.definition.validate(this);
  }

  toDataObject() {
    let job_type = Object.getPrototypeOf(this.definition).constructor.id;

    return {
      id: this.id,
      status: this.status,
      type: job_type,
      name: this.name,
      properties: this.properties
    };
  }
}

export default Job;