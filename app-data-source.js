const {DataSource} = require('typeorm');
const path = require('path');

const postgreSQL = new DataSource({
    type:'postgres',
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    username: process.env.DB_USERNAME,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_DATABASE,
    synchronize:process.env.NODE_ENV === "dev" ? true : false,
    ssl: { rejectUnauthorized: false },
    entities: [path.join(__dirname, 'entities', '*.entities.js')]
})

module.exports = postgreSQL;