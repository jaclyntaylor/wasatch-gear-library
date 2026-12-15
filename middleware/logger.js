const Log = require("../schemas/Log")


const requestLogger = async (req, res, next) => {
  const log = new Log({
    body: req.body,
    ipAddress: req.ip,
    method: req.method,
    query: req.query,
    requestURL: req.originalUrl
  });

  await log.save();
  next()
}

module.exports = {requestLogger}