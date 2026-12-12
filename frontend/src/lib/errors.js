export function getErrorMessage(err, fallback = "Something went wrong. Please try again.") {
  if (!err?.response) {
    return "Cannot reach the server. Check your internet connection and try again.";
  }
  const data = err.response.data;
  if (Array.isArray(data?.errors) && data.errors.length > 0) {
    return data.errors.map((e) => e.message).join(". ");
  }
  return data?.message || fallback;
}