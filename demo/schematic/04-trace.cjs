const { trace } = require("./02-both.cjs");
const { load, options } = require("./project.cjs");

module.exports = (d) => trace(d, load("board"), true);
module.exports.options = options;
