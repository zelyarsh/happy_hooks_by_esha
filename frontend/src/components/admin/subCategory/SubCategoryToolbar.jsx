import { FaPlus, FaSearch, FaTimesCircle } from "react-icons/fa";

import { useCategories } from "../../../context/CategoryContext";

function SubCategoryToolbar({
  search,
  setSearch,
  categoryFilter,
  setCategoryFilter,
  statusFilter,
  setStatusFilter,
  onAdd,
}) {
  const { categories = [] } = useCategories();
  const hasFilters = search || categoryFilter || statusFilter;

  return (
    <div className="bg-white rounded-3xl shadow-lg p-6 flex justify-between items-center flex-wrap gap-4">
      <div className="flex flex-wrap gap-3 flex-1">
        <div className="relative w-full lg:w-80">
          <FaSearch className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search sub categories..."
            className="w-full border rounded-xl py-3 pl-14 pr-4 focus:border-pink-500 outline-none"
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="border rounded-xl px-4 py-3 focus:border-pink-500 outline-none"
        >
          <option value="">All Parent Categories</option>
          {categories.map((c) => (
            <option key={c._id} value={c._id}>
              {c.name}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="border rounded-xl px-4 py-3 focus:border-pink-500 outline-none"
        >
          <option value="">All Statuses</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
        </select>

        {hasFilters && (
          <button
            type="button"
            onClick={() => {
              setSearch("");
              setCategoryFilter("");
              setStatusFilter("");
            }}
            className="rounded-xl bg-pink-100 text-pink-600 px-4 py-3 flex items-center gap-2 hover:bg-pink-200"
          >
            <FaTimesCircle /> Clear
          </button>
        )}
      </div>

      <button
        onClick={onAdd}
        className="bg-gradient-to-r from-pink-500 to-rose-500 text-white px-7 py-3 rounded-xl font-semibold hover:scale-105 transition"
      >
        <FaPlus className="inline mr-2" />
        Add Sub Category
      </button>
    </div>
  );
}

export default SubCategoryToolbar;
