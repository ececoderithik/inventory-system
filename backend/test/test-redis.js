const Redis = require('ioredis');

// Your exact Cloud URL
const url = 'redis://default:gsVxv2C8tGpx42LtYyU0qn4EL1buegyq@redis-17323.c301.ap-south-1-1.ec2.cloud.redislabs.com:17323';

const redis = new Redis(url);

redis.ping()
  .then(res => {
    console.log('✅ Success! Redis says:', res); // Should say PONG
    process.exit(0);
  })
  .catch(err => {
    console.error('❌ Failed to connect:', err.message);
    process.exit(1);
  });