import { apiClient } from "./apiClient";

export const thingService = {
  getThings: () => apiClient.get("/things"),
  getThingsByDevice: (deviceId) => apiClient.get(`/things/${deviceId}`),
  updateThing: (id, data) => apiClient.patch(`/things/${id}`, data),
  toggleThing: (id) => apiClient.patch(`/things/${id}/status`),
  deleteThing: (id) => apiClient.delete(`/things/${id}`),
};
