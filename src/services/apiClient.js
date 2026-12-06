import { emitBackendError } from "../utils/errorBus";

export const baseUrl = "https://thingz-hub-backend.onrender.com/api/v1";
// export const baseUrl = "http://127.0.0.1:8000/api/v1";

export const getWsBaseUrl = (url = baseUrl) => {
  if (url.startsWith("https://")) {
    return url.replace("https://", "wss://");
  }

  if (url.startsWith("http://")) {
    return url.replace("http://", "ws://");
  }

  throw new Error("Invalid base URL protocol");
};

const STATUS_TITLES = {
  400: "Bad Request",
  401: "Unauthorized",
  403: "Access Denied",
  404: "Not Found",
  409: "Conflict",
  422: "Validation Error",
  429: "Too Many Requests",
  500: "Internal Server Error",
  502: "Bad Gateway",
  503: "Service Unavailable",
  504: "Gateway Timeout",
};

const extractErrorMessage = (data, rawText, status, statusText) => {
  if (data && typeof data === "object") {
    if (typeof data.detail === "string" && data.detail.trim()) {
      return data.detail;
    }
    if (Array.isArray(data.detail) && data.detail.length > 0) {
      return data.detail
        .map((item) => {
          if (typeof item === "string") return item;
          const field = Array.isArray(item.loc) ? item.loc[item.loc.length - 1] : null;
          return field && item.msg ? `${field}: ${item.msg}` : item.msg || JSON.stringify(item);
        })
        .join(" · ");
    }
    if (typeof data.message === "string" && data.message.trim()) {
      return data.message;
    }
    if (typeof data.error === "string" && data.error.trim()) {
      return data.error;
    }
  }

  if (rawText && !rawText.trim().startsWith("<")) {
    return rawText.trim().slice(0, 200);
  }

  return statusText || `Server rejected request with status ${status}`;
};

const ironFetch = async (endpoint, customConfig = {}, useRefresh = false) => {
  const headers = {
    "Content-Type": "application/json",
  };

  const access_token = localStorage.getItem("access_token");
  const refresh_token = localStorage.getItem("refresh_token");

  if (access_token) {
    headers["Authorization"] = `Bearer ${access_token}`;
  }
  if (useRefresh && refresh_token) {
    headers["Authorization"] = `Bearer ${refresh_token}`;
  }

  const { silent = false, ...restConfig } = customConfig;

  const config = {
    ...restConfig,
    headers: { ...headers, ...restConfig.headers },
  };

  const method = config.method || "GET";

  // If the request has a JSON body, turn the JS Object into a string
  if (config.body && typeof config.body === "object") {
    config.body = JSON.stringify(config.body);
  }

  let response;
  try {
    response = await fetch(`${baseUrl}${endpoint}`, config);
  } catch (networkErr) {
    const message =
      networkErr?.message && networkErr.message !== "Failed to fetch"
        ? networkErr.message
        : "Unable to reach the backend server. Please check your network or server status.";

    if (!silent) {
      emitBackendError({
        status: "NETWORK",
        title: "Connection Failed",
        message,
        endpoint,
        method,
      });
    }
    throw new Error(message);
  }

  const rawText = await response.text();
  let data = null;
  if (rawText) {
    try {
      data = JSON.parse(rawText);
    } catch {
      data = null;
    }
  }

  if (response.status === 401) {
    const message = extractErrorMessage(
      data,
      rawText,
      401,
      "Session expired. Please log in again."
    );
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");

    if (!silent) {
      emitBackendError({
        status: 401,
        title: "Unauthorized",
        message,
        endpoint,
        method,
      });
    }

    if (window.location.pathname !== "/auth") {
      window.location.href = "/auth";
    }
    throw new Error(message);
  }

  if (!response.ok) {
    const message = extractErrorMessage(
      data,
      rawText,
      response.status,
      response.statusText
    );
    const title =
      STATUS_TITLES[response.status] ||
      (response.status >= 500 ? "Server Error" : "Request Error");

    if (!silent) {
      emitBackendError({
        status: response.status,
        title,
        message,
        endpoint,
        method,
      });
    }

    throw new Error(message);
  }

  return data;
};

export const apiClient = {
  get: (endpoint, useRefresh = false) => ironFetch(endpoint, { method: "GET" }, useRefresh),
  post: (endpoint, body, useRefresh = false) => ironFetch(endpoint, { method: "POST", body }, useRefresh),
  put: (endpoint, body) => ironFetch(endpoint, { method: "PUT", body }),
  patch: (endpoint, body) => ironFetch(endpoint, { method: "PATCH", body }),
  delete: (endpoint) => ironFetch(endpoint, { method: "DELETE" }),
};
