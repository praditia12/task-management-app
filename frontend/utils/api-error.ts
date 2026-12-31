import axios from "axios";

export function getApiErrorMessage(error: unknown): string {
  if (!axios.isAxiosError(error)) {
    return error instanceof Error ? error.message : "Something went wrong.";
  }

  const detail: unknown = error.response?.data?.detail;
  if (typeof detail === "string") {
    return detail;
  }
  if (Array.isArray(detail)) {
    return detail
      .map((item) =>
        typeof item === "object" &&
        item !== null &&
        "msg" in item &&
        typeof item.msg === "string"
          ? item.msg
          : null,
      )
      .filter((message): message is string => message !== null)
      .join(" ");
  }
  if (error.code === "ERR_NETWORK") {
    return "Could not connect to the API. Check that the backend is running.";
  }
  return error.message || "Request failed.";
}
