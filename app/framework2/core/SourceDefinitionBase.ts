import Source from "./Source";
import SourceExecutorBase from "./SourceExecutorBase";

abstract class SourceDefinitionBase {

  static id: string;

  abstract name: string;

  abstract executor: new(source: Source) => SourceExecutorBase;
}

export default SourceDefinitionBase;