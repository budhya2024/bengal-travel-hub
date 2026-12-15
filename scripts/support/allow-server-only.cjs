/* eslint-disable @typescript-eslint/no-require-imports -- CommonJS preload file */
// Lets CLI scripts import server modules: the `server-only` guard is meant for
// Next's bundler and throws in plain Node, so resolve it to an empty module.
const Module = require("node:module");
const path = require("node:path");
const empty = path.join(__dirname, "empty.cjs");
const resolve = Module._resolveFilename;
Module._resolveFilename = function (request, ...rest) {
  if (request === "server-only") return empty;
  return resolve.call(this, request, ...rest);
};
