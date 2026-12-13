import { useState } from "react";

import {
  MapPin,
  IndianRupee,
  SlidersHorizontal,
  RotateCcw,
} from "lucide-react";

import Input from "../common/Input";
import Button from "../common/Button";

import {
  validateFilters,
} from "../../utils/searchUtils";

export default function EventFilters({
  filters,
  categories = [],
  onApply,
  onClear,
}) {
  const [draft, setDraft] = useState({
    venue: filters.venue || "",
    category: filters.category || "",
    startDate: filters.startDate || "",
    endDate: filters.endDate || "",
    minPrice: filters.minPrice || "",
    maxPrice: filters.maxPrice || "",
  });

  const [errors, setErrors] = useState({});

  function handleChange(event) {
    const { name, value } = event.target;

    setDraft((previous) => ({
      ...previous,
      [name]: value,
    }));

    setErrors({});
  }

  function handleSubmit(event) {
    event.preventDefault();

    const validationErrors =
      validateFilters(draft);

    setErrors(validationErrors);

    if (
      Object.keys(validationErrors).length > 0
    ) {
      return;
    }

    onApply(draft);
  }

  function handleClear() {
    setDraft({
      venue: "",
      category: "",
      startDate: "",
      endDate: "",
      minPrice: "",
      maxPrice: "",
    });

    setErrors({});
    onClear();
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-5"
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">

        {/* Category */}
        <div className="space-y-1.5">
          <label
            htmlFor="event-category"
            className="block text-sm font-medium text-slate-700"
          >
            Category
          </label>

          <select
            id="event-category"
            name="category"
            value={draft.category}
            onChange={handleChange}
            className="
              w-full rounded-lg border
              border-slate-300 bg-white
              px-4 py-3 text-sm
              focus:border-primary-500
              focus:ring-2 focus:ring-primary-100
            "
          >
            <option value="">
              All categories
            </option>

            {categories.map((category) => (
              <option
                key={category}
                value={category}
              >
                {category}
              </option>
            ))}
          </select>
        </div>

        {/* Venue */}
        <Input
          label="Venue"
          name="venue"
          icon={MapPin}
          placeholder="City or venue"
          value={draft.venue}
          onChange={handleChange}
        />

        {/* Start date */}
        <Input
          label="Start date"
          name="startDate"
          type="date"
          value={draft.startDate}
          onChange={handleChange}
          error={errors.startDate}
        />

        {/* End date */}
        <Input
          label="End date"
          name="endDate"
          type="date"
          value={draft.endDate}
          onChange={handleChange}
          error={errors.endDate}
        />

        {/* Minimum price */}
        <Input
          label="Minimum price"
          name="minPrice"
          type="number"
          min="0"
          step="0.01"
          icon={IndianRupee}
          placeholder="0"
          value={draft.minPrice}
          onChange={handleChange}
          error={errors.minPrice}
        />

        {/* Maximum price */}
        <Input
          label="Maximum price"
          name="maxPrice"
          type="number"
          min="0"
          step="0.01"
          icon={IndianRupee}
          placeholder="Any price"
          value={draft.maxPrice}
          onChange={handleChange}
          error={errors.maxPrice}
        />
      </div>

      <div className="flex flex-wrap justify-end gap-3 border-t border-slate-100 pt-4">
        <Button
          type="button"
          variant="outline"
          onClick={handleClear}
        >
          <RotateCcw size={16} />
          Clear Filters
        </Button>

        <Button type="submit">
          <SlidersHorizontal size={16} />
          Apply Filters
        </Button>
      </div>
    </form>
  );
}