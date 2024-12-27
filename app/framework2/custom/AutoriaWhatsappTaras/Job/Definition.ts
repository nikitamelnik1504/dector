import JobDefinitionBase from "../../../core/JobDefinitionBase";
import Builder from "./Builder";
import Validator from "./Validator";
import Executor from "./Executor";
import SourceDefinition from "../Source/Definition";

class Definition extends JobDefinitionBase {

  static id = 'autoria_whatsapp_taras';

  builder = Builder;

  validator = Validator;

  executor = Executor;

  name = 'Autoria Whatsapp Taras';

  properties = {
    notes: '',
  };

  source = SourceDefinition;
}

export default Definition;