import JobInterface from "./JobInterface";

abstract class Job implements JobInterface {

  abstract config: any;

  abstract run(): void;
}

export default Job;