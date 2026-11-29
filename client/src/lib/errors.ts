import axios from "axios";

// Turns any error into a message we can show the user.
// Our API always answers errors as { error: "..." }.
export function getErrorMessage(err: unknown): string {
  if (axios.isAxiosError(err)) {
    if (err.response?.data?.error) return String(err.response.data.error);
    if (!err.response) return "Could not reach the server. Is the API running?";
  }
  return "Something went wrong. Please try again.";
}
