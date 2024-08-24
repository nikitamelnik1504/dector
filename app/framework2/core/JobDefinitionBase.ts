import Job from "./Job";
import JobBuilderBase from "./JobBuilderBase";

abstract class JobDefinitionBase {

  static id: string;

  abstract builder: typeof JobBuilderBase;
  // abstract validator;
  abstract name: string;
  // abstract parser; // @todo Implement autoload via ParserLoader.
  // abstract chatter; // @todo Implement autoload via ChatterLoader.

  validate(job: Job) {
  }

  abstract build(values: Record<any, any>): Job;

}

export default JobDefinitionBase;