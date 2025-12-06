"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const pg_1 = require("pg");
const config_1 = require("../utils/config");
const pool = new pg_1.Pool({
    connectionString: config_1.config.database.url,
    ssl: config_1.config.node_env === 'production' ? { rejectUnauthorized: false } : false,
});
exports.default = pool;
//# sourceMappingURL=index.js.map