import JobManager from "./core/JobManager";
import QueueManager from "./core/QueueManager";
import SourceManager from "./core/SourceManager";

/**
 * @todo Load QueueManager fist and pass it to JobManager via DI.
 */
const boot = async () => {
  const sourceManager = await SourceManager.init();
  const jobManager = await JobManager.init(sourceManager);
  const queueManager = await QueueManager.init(jobManager);

  return { sourceManager, jobManager, queueManager };
};

module.exports = { boot }