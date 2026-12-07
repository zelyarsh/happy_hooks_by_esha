import { useMemo, useState } from "react";

import { useSubCategories } from "../../../context/SubCategoryContext";
import { useCategories } from "../../../context/CategoryContext";
import { useProducts } from "../../../context/ProductContext";
import { useToast } from "../../../context/ToastContext";

import SubCategoryActions from "./SubCategoryActions";
import SubCategoryStatusBadge from "./SubCategoryStatusBadge";
import BulkSubCategoryActions from "./BulkSubCategoryActions";

import SubCategoryModal from "./SubCategoryModal";
import ViewSubCategoryModal from "./ViewSubCategoryModal";
import DeleteSubCategoryModal from "./DeleteSubCategoryModal";

import SubCategoryPagination from "./SubCategoryPagination";

const PAGE_SIZE = 10;

const idOf = (v) => (v && typeof v === "object" ? String(v._id || "") : String(v || ""));

function SubCategoryTable({ search = "", categoryFilter = "", statusFilter = "" }) {
  const { products = [] } = useProducts();
  const { categories = [] } = useCategories();
  const { showToast } = useToast();

  const {
    subCategories = [],
    loading,
    error,
    fetchSubCategories,
    updateSubCategory,
    deleteSubCategory,
    duplicateSubCategory,
    toggleFeatured,
    toggleStatus,
    bulkDelete,
    bulkActivate,
    bulkDeactivate,
    bulkFeature,
  } = useSubCategories();

  const [selected, setSelected] = useState([]);
  const [page, setPage] = useState(1);
  const [busyId, setBusyId] = useState(null);

  // Keep the id, not a copy of the row, so open modals always show fresh data
  const [currentId, setCurrentId] = useState(null);
  const [mode, setMode] = useState(null); // "edit" | "view" | "delete"
  const current = subCategories.find((s) => String(s._id) === String(currentId)) || null;

  const close = () => {
    setMode(null);
    setCurrentId(null);
  };

  const report = (result, okTitle, okMessage) => {
    if (result?.success) {
      if (okTitle) showToast({ type: "success", title: okTitle, message: okMessage });
    } else {
      showToast({ type: "error", title: "Something went wrong", message: result?.message || "Please try again." });
    }
    return result?.success;
  };

  const categoryName = useMemo(() => {
    const map = new Map(categories.map((c) => [String(c._id), c.name]));
    return (item) => item.category?.name || map.get(String(item.categoryId)) || "";
  }, [categories]);

  // Real product counts from products linked to each sub category
  const productCounts = useMemo(() => {
    const counts = new Map();
    products.forEach((p) => {
      const id = idOf(p.subCategoryId);
      if (id) counts.set(id, (counts.get(id) || 0) + 1);
    });
    return counts;
  }, [products]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();

    return subCategories
      .filter((item) => {
        const parent = categoryName(item).toLowerCase();
        const matchesSearch =
          !q ||
          item.name?.toLowerCase().includes(q) ||
          item.slug?.toLowerCase().includes(q) ||
          parent.includes(q);
        const matchesCategory = !categoryFilter || item.categoryId === String(categoryFilter);
        const matchesStatus = !statusFilter || item.status === statusFilter;
        return matchesSearch && matchesCategory && matchesStatus;
      })
      .sort((a, b) => {
        // group by parent category, then by display order
        const byParent = (categoryName(a) || "~").localeCompare(categoryName(b) || "~");
        return byParent || (a.displayOrder || 0) - (b.displayOrder || 0);
      });
  }, [subCategories, search, categoryFilter, statusFilter, categoryName]);

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, pages);
  const pageItems = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  // Only act on selected rows that still exist and are visible
  const visibleIds = new Set(filtered.map((item) => String(item._id)));
  const activeSelection = selected.filter((id) => visibleIds.has(String(id)));

  const selectItem = (id) =>
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const pageIds = pageItems.map((item) => item._id);
  const allOnPageSelected = pageIds.length > 0 && pageIds.every((id) => activeSelection.includes(id));

  const selectAll = () =>
    setSelected((prev) =>
      allOnPageSelected ? prev.filter((id) => !pageIds.includes(id)) : [...new Set([...prev, ...pageIds])]
    );

  const runBulk = async (fn, label) => {
    const count = activeSelection.length;
    const result = await fn(activeSelection);
    if (report(result, label, `${count} sub categories updated.`)) setSelected([]);
  };

  const rowAction = async (id, fn) => {
    setBusyId(id);
    const result = await fn();
    setBusyId(null);
    report(result);
  };

  return (
    <>
      <BulkSubCategoryActions
        selected={activeSelection}
        onDelete={() => {
          if (!window.confirm(`Delete ${activeSelection.length} sub categories? This cannot be undone.`)) return;
          runBulk(bulkDelete, "Deleted");
        }}
        onActivate={() => runBulk(bulkActivate, "Activated")}
        onDeactivate={() => runBulk(bulkDeactivate, "Deactivated")}
        onFeature={() => runBulk(bulkFeature, "Featured")}
      />

      <div className="bg-white rounded-3xl shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1100px]">
            <thead className="bg-pink-50">
              <tr>
                <th className="p-5 text-center">
                  <input
                    type="checkbox"
                    aria-label="Select all on this page"
                    checked={allOnPageSelected}
                    onChange={selectAll}
                  />
                </th>
                <th className="p-4 text-left">Image</th>
                <th className="p-4 text-left">Sub Category</th>
                <th className="p-4 text-left">Parent Category</th>
                <th className="p-4 text-center">Order</th>
                <th className="p-4 text-center">Products</th>
                <th className="p-4 text-left">Featured</th>
                <th className="p-4 text-left">Status</th>
                <th className="p-4 text-left">Created</th>
                <th className="p-4 text-center">Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading && subCategories.length === 0 ? (
                <tr>
                  <td colSpan="10" className="text-center py-16 text-gray-500">
                    Loading sub categories...
                  </td>
                </tr>
              ) : error && subCategories.length === 0 ? (
                <tr>
                  <td colSpan="10" className="text-center py-16 text-red-500">
                    {error}{" "}
                    <button onClick={fetchSubCategories} className="underline text-pink-600 ml-2">
                      Try again
                    </button>
                  </td>
                </tr>
              ) : pageItems.length === 0 ? (
                <tr>
                  <td colSpan="10" className="text-center py-16 text-gray-500">
                    {subCategories.length === 0
                      ? 'No sub categories yet. Click "Add Sub Category" to create one.'
                      : "No sub categories match your filters."}
                  </td>
                </tr>
              ) : (
                pageItems.map((item) => {
                  const parent = categoryName(item);
                  const busy = busyId === item._id;

                  return (
                    <tr
                      key={item._id}
                      className={`border-t hover:bg-pink-50 transition ${busy ? "opacity-50" : ""}`}
                    >
                      <td className="p-4 text-center">
                        <input
                          type="checkbox"
                          aria-label={`Select ${item.name}`}
                          checked={activeSelection.includes(item._id)}
                          onChange={() => selectItem(item._id)}
                        />
                      </td>

                      <td className="p-4">
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.name}
                            loading="lazy"
                            decoding="async"
                            className="w-16 h-16 rounded-xl object-cover border"
                          />
                        ) : (
                          <div className="w-16 h-16 rounded-xl bg-pink-50 flex items-center justify-center text-pink-400 text-xs font-semibold">
                            No Image
                          </div>
                        )}
                      </td>

                      <td className="p-4">
                        <div className="font-semibold text-gray-800">{item.name}</div>
                        {item.slug && <div className="text-xs text-gray-400 mt-1">/{item.slug}</div>}
                      </td>

                      <td className="p-4">
                        {parent ? (
                          <span className="font-medium text-gray-700">{parent}</span>
                        ) : (
                          <span className="text-xs font-semibold bg-orange-100 text-orange-600 px-3 py-1 rounded-full">
                            Parent deleted – edit to assign
                          </span>
                        )}
                      </td>

                      <td className="p-4 text-center">{item.displayOrder}</td>

                      <td className="p-4 text-center">
                        <span className="inline-flex items-center px-3 py-1 rounded-full bg-purple-50 text-purple-600 text-sm font-semibold">
                          {productCounts.get(String(item._id)) || 0}
                        </span>
                      </td>

                      <td className="p-4">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => rowAction(item._id, () => toggleFeatured(item._id))}
                          className={`px-3 py-2 rounded-full text-sm font-semibold transition whitespace-nowrap ${
                            item.featured ? "bg-yellow-100 text-yellow-600" : "bg-gray-100 text-gray-500"
                          }`}
                        >
                          {item.featured ? "⭐ Featured" : "Not Featured"}
                        </button>
                      </td>

                      <td className="p-4">
                        <button
                          type="button"
                          disabled={busy}
                          title="Click to toggle"
                          onClick={() => rowAction(item._id, () => toggleStatus(item._id))}
                        >
                          <SubCategoryStatusBadge status={item.status} />
                        </button>
                      </td>

                      <td className="p-4 text-sm text-gray-500 whitespace-nowrap">
                        {item.createdAt ? new Date(item.createdAt).toLocaleDateString() : "—"}
                      </td>

                      <td className="p-4">
                        <SubCategoryActions
                          onView={() => {
                            setCurrentId(item._id);
                            setMode("view");
                          }}
                          onEdit={() => {
                            setCurrentId(item._id);
                            setMode("edit");
                          }}
                          onDelete={() => {
                            setCurrentId(item._id);
                            setMode("delete");
                          }}
                          onDuplicate={async () => {
                            setBusyId(item._id);
                            const result = await duplicateSubCategory(item);
                            setBusyId(null);
                            report(result, "Duplicated", `A copy of "${item.name}" was created.`);
                          }}
                        />
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <SubCategoryPagination
        page={safePage}
        pageSize={PAGE_SIZE}
        total={filtered.length}
        onPageChange={(n) => setPage(Math.min(Math.max(1, n), pages))}
      />

      <SubCategoryModal
        // key gives each record a fresh form
        key={currentId ?? "none"}
        open={mode === "edit" && !!current}
        subCategory={current}
        onClose={close}
        onSave={async (data) => {
          const result = await updateSubCategory(current._id, data);
          if (report(result, "Saved", `"${data.name}" updated.`)) close();
        }}
      />

      <ViewSubCategoryModal
        open={mode === "view" && !!current}
        subCategory={
          current
            ? {
                ...current,
                parentName: categoryName(current),
                productCount: productCounts.get(String(current._id)) || 0,
              }
            : null
        }
        onClose={close}
      />

      <DeleteSubCategoryModal
        open={mode === "delete" && !!current}
        subCategory={current}
        onClose={close}
        onDelete={async (id) => {
          const result = await deleteSubCategory(id);
          if (report(result, "Deleted", "Sub category removed.")) {
            setSelected((prev) => prev.filter((x) => x !== id));
            close();
          }
        }}
      />
    </>
  );
}

export default SubCategoryTable;
