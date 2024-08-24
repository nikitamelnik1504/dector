import SourceDefinitionBase from "./SourceDefinitionBase";

class Source {

  public status?: "created" | "running" | "paused" | "stopped" | "completed" | "failed"; // @todo Use from type.

  public id;

  public name;

  public properties: Record<any, any>;

  public definition: SourceDefinitionBase;

  constructor(definition: SourceDefinitionBase, name: string, properties: any, id: string | null = null) {
    this.definition = definition;
    this.id = id;
    this.name = name;
    this.properties = properties;
  }

  toDataObject() {
    let source_type = Object.getPrototypeOf(this.definition).constructor.id;

    return {
      id: this.id,
      status: this.status,
      type: source_type,
      name: this.name,
      properties: this.properties
    };
  }

}

export default Source;