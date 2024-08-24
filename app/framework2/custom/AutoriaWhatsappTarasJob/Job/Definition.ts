import JobDefinitionBase from "../../../core/JobDefinitionBase";
import Builder from "./Builder";
import Job from "../../../core/Job";

class Definition extends JobDefinitionBase {

  static id = 'autoria_whatsapp_taras';

  builder = Builder;

  name = 'Autoria Whatsapp Taras';

  build(values: Record<any, any>): Job {
    const builder = new this.builder(this);
    return builder.build(values);
  }

}

export default Definition;