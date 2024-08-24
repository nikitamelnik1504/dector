import JobManager from "./core/JobManager";
import QueueManager from "./core/QueueManager";

/**
 * @todo Load QueueManager fist and pass it to JobManager via DI.
 */
const boot = async () => {
  const jobManager = await JobManager.init();
  const queueManager = await QueueManager.init(jobManager);

  return { jobManager, queueManager };
};

module.exports = { boot }