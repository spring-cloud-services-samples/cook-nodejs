let services = null;

// Parses services from VCAP_SERVICES and caches it.
function getServices() {
  if (services) {
    return services;
  }

  if (process.env.VCAP_SERVICES) {
    services = JSON.parse(process.env.VCAP_SERVICES);
  }

  if (!services) {
    throw new Error('Could not parse VCAP_SERVICES.');
  }

  return services;
}

// Returns credentials for given service.
const getCredentials = (service) => {
  const services = getServices();
  let credentials = null;
  credentials = services[service]?.[0]?.credentials;

  if (!credentials) {
    throw new Error(
      `The application is not bound to a '${service}' service instance. Please bind and try again.`,
    );
  }

  return credentials;
};

// Returns uri of given service.
const getUri = (service) => {
  const credentials = getCredentials(service);

  return credentials.uri;
};

export default {
  getCredentials,
  getUri,
};
