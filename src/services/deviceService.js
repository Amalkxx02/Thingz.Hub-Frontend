import { apiClient } from "./apiClient";

export const apiDevice = {
  getDevices: () => apiClient.get("/devices/client"),
  getDeviceById: (id) => apiClient.get(`/devices/client/${id}`),
  createDevice: (credentials) => apiClient.post("/devices/client", credentials),
  toggleDevice: (id) => apiClient.patch(`/devices/client/${id}/status`),
  rotateKey: (id) => apiClient.patch(`/devices/client/${id}/rotate-key`),
  revokeDevice: (id) => apiClient.patch(`/devices/client/${id}/revoke`),
  revokeAllDevices: () => apiClient.patch("/devices/client/revoke-all"),
  deleteDevice: (id) => apiClient.delete(`/devices/client/${id}`),
};
