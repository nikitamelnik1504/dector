import JobBuilderBase from "../../../core/JobBuilderBase";
import Job from "../../../core/Job";

class Builder extends JobBuilderBase {
  build(values: Record<any, any>): Job {
    if (!("name" in values)) {
      throw new Error();
    }

    if (!("properties" in values)) {
      throw new Error();
    }

    return new Job(this.definition, values.name, values.properties);
  }
}

export default Builder