import env from '../environment/index.js';
import services from './vcap-services.js';
import application from './vcap-application.js';
import oauth2 from './oauth2.js';

const DEFAULT_PROFILE = 'default';

const NAME = env.name || application.getName() || 'application';
const PROFILES = env.profiles || DEFAULT_PROFILE;
const LABEL = env.label || 'main';

function buildConfigUri() {
  return `${services.getUri('p.config-server')}/${NAME}/${PROFILES}/${LABEL}`;
}

async function makeHttpRequest(url, accept) {
  const token = await oauth2.getAccessToken();
  const response = await fetch(`${url}`, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: accept,
    },
  });

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}, url: ${url}`);
  }
  return response;
}

// Loads properties from the config-server.
const load = async () => {
  const url = `${buildConfigUri()}`;

  console.log(`Loading properties from ${url}`);

  const response = await makeHttpRequest(`${url}`, 'application/json');

  // Merge the property sources into a single properties object.
  return (await response.json()).propertySources
    .map((it) => it.source)
    .reduce((acc, source) => ({ ...source, ...acc }), {});
};

// Loads a text resource from the config-server.
const loadTextResource = async (name) => {
  const url = `${buildConfigUri()}/${name}`;

  console.log(`Loading text resource from ${url}`);

  const response = await makeHttpRequest(`${url}`, 'text/plain');

  return await response.text();
};

// Loads a binary resource from the config-server.
const loadBinaryResource = async (name) => {
  const url = `${buildConfigUri()}/${name}`;

  console.log(`Loading binary resource from ${url}`);

  const response = await makeHttpRequest(`${url}`, 'application/octet-stream');

  return response.blob();
};

export default {
  load,
  loadTextResource,
  loadBinaryResource,
};
