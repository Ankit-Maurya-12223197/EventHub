export const PAGE_SIZE = 9;

export const FILTER_KEYS = [
  "name",
  "venue",
  "category",
  "startDate",
  "endDate",
  "minPrice",
  "maxPrice",
];

export const DEFAULT_FILTERS = {
  name: "",
  venue: "",
  category: "",
  startDate: "",
  endDate: "",
  minPrice: "",
  maxPrice: "",
};

export function parseSearchParams(params) {
  const filters = { ...DEFAULT_FILTERS };

  FILTER_KEYS.forEach((key) => {
    filters[key] = params.get(key) || "";
  });

  const requestedPage = Number(
    params.get("page") || 1
  );

  const page =
    Number.isSafeInteger(requestedPage) &&
    requestedPage >= 1 &&
    requestedPage <= 100000
      ? requestedPage
      : 1;

  return {
    ...filters,
    page,
    limit: PAGE_SIZE,
  };
}

export function buildSearchParams(filters) {
  const params = new URLSearchParams();

  FILTER_KEYS.forEach((key) => {
    const value = filters[key];

    if (
      value !== undefined &&
      value !== null &&
      String(value).trim() !== ""
    ) {
      params.set(key, String(value).trim());
    }
  });

  if (
    Number.isSafeInteger(filters.page) &&
    filters.page > 1 &&
    filters.page <= 100000
  ) {
    params.set("page", String(filters.page));
  }

  return params;
}

function hasValue(value) {
  return (
    value !== undefined &&
    value !== null &&
    String(value).trim() !== ""
  );
}

function isValidPrice(value) {
  const price = Number(value);

  return (
    Number.isFinite(price) &&
    price >= 0
  );
}

function isValidDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(value);

  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  );
}

export function validateFilters(filters) {
  const errors = {};

  if (
    hasValue(filters.minPrice) &&
    !isValidPrice(filters.minPrice)
  ) {
    errors.minPrice =
      "Minimum price must be a non-negative number";
  }

  if (
    hasValue(filters.maxPrice) &&
    !isValidPrice(filters.maxPrice)
  ) {
    errors.maxPrice =
      "Maximum price must be a non-negative number";
  }

  if (
    !errors.minPrice &&
    !errors.maxPrice &&
    hasValue(filters.minPrice) &&
    hasValue(filters.maxPrice) &&
    Number(filters.minPrice) >
      Number(filters.maxPrice)
  ) {
    errors.maxPrice =
      "Maximum price must be greater than or equal to minimum price";
  }

  if (
    filters.startDate &&
    !isValidDate(filters.startDate)
  ) {
    errors.startDate = "Enter a valid start date";
  }

  if (
    filters.endDate &&
    !isValidDate(filters.endDate)
  ) {
    errors.endDate = "Enter a valid end date";
  }

  if (
    !errors.startDate &&
    !errors.endDate &&
    filters.startDate &&
    filters.endDate &&
    filters.startDate > filters.endDate
  ) {
    errors.endDate =
      "End date must be on or after start date";
  }

  return errors;
}

export function hasActiveFilters(filters) {
  return FILTER_KEYS.some((key) =>
    hasValue(filters[key])
  );
}