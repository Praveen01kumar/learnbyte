// A middleware is a function (req, res, next). Call next() to continue, or end the response yourself.
module.exports = function requestLogger(req, res, next) {
  // 'finish' fires after the response has been handed to the network.
  res.on('finish', () => {
    // req.originalUrl keeps the full path, req.url is rewritten inside mounted routers.
    console.log(`${req.method} ${req.originalUrl} ${res.statusCode}`);
  });
  next();
};
