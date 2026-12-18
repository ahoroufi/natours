const dotenv = require('dotenv');
dotenv.config({ path: './config.env' });

const app = require('./app');

console.log('NODE_ENV', process.env.NODE_ENV);

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`App running on port ${port}...`);
});
