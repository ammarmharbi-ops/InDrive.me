let modelsRef = null;

export function setModels(models) {
  modelsRef = models;
}

export function getModels() {
  if (!modelsRef) {
    throw new Error('Models not initialized. Call setModels(models) before using realtime handlers.');
  }
  return modelsRef;
}

export default { setModels, getModels };