import JobBuilderBase from "./JobBuilderBase";
import JobExecutorBase from "./JobExecutorBase";
import JobValidatorBase from "./JobValidatorBase";
import Job from "./Job";
import SourceDefinitionBase from "./SourceDefinitionBase";
import SourceExecutorBase from "./SourceExecutorBase";

abstract class JobDefinitionBase {

  static id: string;

  abstract builder: new(job: Job) => JobBuilderBase;
  abstract validator: new(job: Job) => JobValidatorBase;
  abstract executor: new(job: Job, sourceExecutor: SourceExecutorBase) => JobExecutorBase;
  abstract name: string;
  abstract source: new() => SourceDefinitionBase;
  // abstract destination;

  abstract properties: Record<any, any>;

}

export default JobDefinitionBase;