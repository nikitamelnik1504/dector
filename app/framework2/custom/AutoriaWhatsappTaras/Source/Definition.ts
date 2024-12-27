import SourceDefinitionBase from "../../../core/SourceDefinitionBase";
import Executor from "./Executor";

class Definition extends SourceDefinitionBase {

  static id = 'autoria_parser'

  name = 'Autoria Parser';

  executor = Executor;

}

export default Definition;