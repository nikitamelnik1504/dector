import JobDefinitionBase from "../../../core/JobDefinitionBase";
import Builder from "./Builder";
import Validator from "./Validator";
import Executor from "./Executor";
import SourceDefinition from "../Source/Definition";

class Definition extends JobDefinitionBase {

  static id = 'autoria_file';

  builder = Builder;

  validator = Validator;

  executor = Executor;

  name = 'Autoria File';

  properties = {
    notes: '',
  };

  source = SourceDefinition;
}

export default Definition;