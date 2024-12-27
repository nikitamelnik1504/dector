import AutoriaParser from "../custom/Parser/AutoriaParser";

class ParserService {
  getAutoriaParser(userId: number) {
    return new AutoriaParser(userId);
  }
}

module.exports = ParserService;
