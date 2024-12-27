import JobBuilderBase from "../../../core/JobBuilderBase";

class Builder extends JobBuilderBase {

  public getProperties() {
    const properties = super.getProperties();
    properties.push('notes');
    return properties;
  }

}

export default Builder