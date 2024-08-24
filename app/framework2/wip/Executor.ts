class Executor {

  status : 'new' | 'parser' | 'chatter' | 'paused' | 'stopped';

  async start() {
    ParserExecutor.start();
    ChatterExecutor.start();
  }

  continue() {

  }

  pause() {}

  stop() {}
}