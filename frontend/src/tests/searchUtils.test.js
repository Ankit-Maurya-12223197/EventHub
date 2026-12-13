import {
  describe,
  it,
  expect,
} from "vitest";

import {
  parseSearchParams,
  buildSearchParams,
  validateFilters,
  hasActiveFilters,
} from "../utils/searchUtils";

describe("Search utilities", () => {
  it("should return default pagination", () => {
    const result = parseSearchParams(
      new URLSearchParams()
    );

    expect(result.page).toBe(1);
    expect(result.limit).toBe(9);
  });

  it("should parse URL filters", () => {
    const result = parseSearchParams(
      new URLSearchParams(
        "name=Tech&category=Technology&page=2"
      )
    );

    expect(result.name).toBe("Tech");
    expect(result.category).toBe("Technology");
    expect(result.page).toBe(2);
  });

  it("should normalize invalid page numbers", () => {
    const result = parseSearchParams(
      new URLSearchParams("page=-5")
    );

    expect(result.page).toBe(1);
  });

  it("should reject fractional page numbers", () => {
    const result = parseSearchParams(
      new URLSearchParams("page=1.5")
    );

    expect(result.page).toBe(1);
  });

  it("should omit empty filters from the URL", () => {
    const result = buildSearchParams({
      name: "Tech",
      venue: "",
      category: "",
      page: 1,
    });

    expect(result.get("name")).toBe("Tech");
    expect(result.has("venue")).toBe(false);
    expect(result.has("category")).toBe(false);
    expect(result.has("page")).toBe(false);
  });

  it("should preserve zero ticket price", () => {
    const result = buildSearchParams({
      maxPrice: 0,
    });

    expect(result.get("maxPrice")).toBe("0");
  });

  it("should preserve page numbers above one", () => {
    const result = buildSearchParams({
      page: 3,
    });

    expect(result.get("page")).toBe("3");
  });

  it("should reject negative prices", () => {
    const errors = validateFilters({
      minPrice: "-100",
    });

    expect(errors.minPrice).toBeDefined();
  });

  it("should reject an invalid price range", () => {
    const errors = validateFilters({
      minPrice: "1000",
      maxPrice: "100",
    });

    expect(errors.maxPrice).toBeDefined();
  });

  it("should reject an invalid date range", () => {
    const errors = validateFilters({
      startDate: "2027-03-01",
      endDate: "2027-02-01",
    });

    expect(errors.endDate).toBeDefined();
  });

  it("should accept valid filters", () => {
    expect(
      validateFilters({
        minPrice: "0",
        maxPrice: "1000",
        startDate: "2027-02-01",
        endDate: "2027-03-01",
      })
    ).toEqual({});
  });

  it("should detect active filters", () => {
    expect(
      hasActiveFilters({ category: "Music" })
    ).toBe(true);
  });

  it("should not consider pagination a filter", () => {
    expect(
      hasActiveFilters({ page: 2, limit: 9 })
    ).toBe(false);
  });
});