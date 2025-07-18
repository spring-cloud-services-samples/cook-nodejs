import express from 'express';
import config from './src/config-server.js';
import env from './environment/index.js';

const cook = express();

let x;
let properties = {};
config
  .load()
  .then((data) => {
    properties = data;
    console.log('Properties loaded successfully');
    cook.listen(env.port, '0.0.0.0', () => {
      console.log(`Server listening on port ${env.port}`);
    });
  })
  .catch((e) => {
    properties = {};
    console.error('Error loading properties:', e);
  });

cook.get('/restaurant', async (_req, res) => {
  res.send(`Today's special is: ${properties['cook.special'] || 'none'}`);
});

cook.get('/restaurant/secret-menu', async (_req, res) => {
  res.send(`${properties['secretMenu'] || 'none'}`);
});

cook.get('/restaurant/dessert-menu', async (_req, res) => {
  res.send((await config.loadTextResource('dessert.json')) || 'none');
});
