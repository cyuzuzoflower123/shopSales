const mysql = require('mysql2/promise');

const db = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'smartshop_db',
});

db.query('SELECT 1')
  .then(() => console.log('MySQL connected'))
  .catch((err) => console.log(err));

module.exports = db;
