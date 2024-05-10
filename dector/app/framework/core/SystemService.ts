let pjson = require('../../../package.json');

class SystemService {
  getVersion() {
    return pjson.version;
  }
}

module.exports = SystemService;