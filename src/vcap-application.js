let application = null;

// Parses application from VCAP_APPLICATION and caches it.
function getApplication() {
  if (application) {
    return application;
  }

  if (process.env.VCAP_APPLICATION) {
    application = JSON.parse(process.env.VCAP_APPLICATION);
  }

  if (!application) {
    throw new Error('Could not parse VCAP_APPLICATION.');
  }

  return application;
}

// Returns the application name from VCAP_APPLICATION.
const getName = () => {
  return getApplication()?.name;
};

export default {
  getName,
};
