import env from '../environment/index.js';
import services from './vcap-services.js';
import application from './vcap-application.js';
import oauth2 from './oauth2.js';

const DEFAULT_PROFILE = 'default';
const NAME = env.name || application.getName() || 'application';

function configServerUri() {
  return services.getUri('p.config-server');
}

// Loads properties from the config-server for the given profiles.
async function loadProperties(profiles) {
  const url = `${configServerUri()}/${NAME}/${profiles}/${env.label}`.replace(
    /\/$/,
    '',
  );

  console.log(`Loading properties from ${url}`);

  const token = await oauth2.getAccessToken();
  const response = await fetch(`${url}`, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`HTTP error! Status: ${response.status}`);
  }

  // Merge the property sources into a single properties object.
  return (await response.json()).propertySources
    .map((it) => it.source)
    .reduce((acc, source) => ({ ...source, ...acc }), {});
}

// Loads properties from the config-server.
const load = async () => {
  // If given profile is not the default profile, load the default properties first.
  let defaultProperties = {};
  if (env.profiles !== DEFAULT_PROFILE) {
    defaultProperties = await loadProperties(DEFAULT_PROFILE);
  }

  // Merge the default properties with the profile-specific properties.
  return { ...defaultProperties, ...(await loadProperties(env.profiles)) };
};

// Loads a text resource from the config-server.
const loadTextResource = async (name) => {
  const url = `${configServerUri()}/${NAME}/${env.profiles}/${env.label || 'main'}/${name}`;

  console.log(`Loading text resource from ${url}`);

  const token = await oauth2.getAccessToken();
  const response = await fetch(`${url}`, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'plain/text',
    },
  });

  if (!response.ok) {
    throw new Error(`HTTP error! Status: ${response.status}`);
  }

  return await response.text();
};

// Loads a binary resource from the config-server.
const loadBinaryResource = async (name) => {
  const url = `${configServerUri()}/${NAME}/${env.profiles}/${env.label || 'main'}/${name}`;

  console.log(`Loading binary resource from ${url}`);

  const token = await oauth2.getAccessToken();
  const response = await fetch(`${url}`, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/octet-stream',
    },
  });

  if (!response.ok) {
    throw new Error(`HTTP error! Status: ${response.status}`);
  }

  return response.blob();
};

export default {
  load,
  loadTextResource,
  loadBinaryResource,
};
