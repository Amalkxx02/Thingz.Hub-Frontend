import { apiClient } from "./apiClient";

export const apiDevice = {
  getDevices: () => apiClient.get("/devices/client"),
  createDevice: (credentials) => apiClient.post("/devices/client", credentials),
};
