export function getApiErrorMessage(error, fallback = "Something went wrong. Please try again.") {
  if (!error) return fallback;

  if (!error.response) {
    return "Unable to reach the server. Please check your connection and try again.";
  }

  const { status, data } = error.response;
  if (data?.message) {
    return data.message;
  }

  switch (status) {
    case 400:
      return "Invalid request. Please check your input and try again.";
    case 401:
      return "Your session has expired. Please log in again.";
    case 403:
      return "You do not have permission to perform this action.";
    case 404:
      return "The requested resource was not found.";
    case 409:
      return "This item already exists.";
    case 422:
      return "Please check the highlighted fields and try again.";
    case 429:
      return "Too many requests. Please wait a moment and try again.";
    default:
      return fallback;
  }
}

export function getApiFieldErrors(error) {
  const errors = error?.response?.data?.errors;
  if (!Array.isArray(errors)) return {};

  return errors.reduce((acc, item) => {
    if (item?.field && item?.message && !acc[item.field]) {
      acc[item.field] = item.message;
    }
    return acc;
  }, {});
}

