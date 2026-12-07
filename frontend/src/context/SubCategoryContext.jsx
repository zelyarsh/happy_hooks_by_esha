import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  getSubCategories,
  createSubCategory,
  updateSubCategory as updateSubCategoryAPI,
  deleteSubCategory as deleteSubCategoryAPI,
} from "../services/subCategoryService";
import { slugify } from "../utils/image";

const SubCategoryContext = createContext();

// The API returns `categoryId` populated as { _id, name, slug }.
// Most of the UI compares it with category ids as a string, which never
// matched an object - so the parent showed "—", the product form listed no
// sub categories, and edits sent an object back to the server and failed.
// Normalise once here: `categoryId` is always the id string and
// `category` holds the populated object.
const idOf = (value) =>
  value && typeof value === "object" ? String(value._id || "") : String(value || "");

function normalize(item) {
  const populated =
    item.categoryId && typeof item.categoryId === "object" ? item.categoryId : item.category;

  return {
    ...item,
    categoryId: idOf(item.categoryId || item.category),
    category: populated && typeof populated === "object" ? populated : null,
  };
}

// Only the fields the API accepts.
function toPayload(item) {
  const name = (item.name || "").trim();
  return {
    name,
    slug: slugify(item.slug || name),
    categoryId: idOf(item.categoryId || item.category),
    description: (item.description || "").trim(),
    image: item.image || "",
    featured: Boolean(item.featured),
    status: item.status === "Inactive" ? "Inactive" : "Active",
    displayOrder: Number(item.displayOrder) || 1,
  };
}

const fail = (message) => ({ success: false, message });

export function SubCategoryProvider({ children }) {
  const [subCategories, setSubCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchSubCategories = useCallback(async () => {
    try {
      setLoading(true);
      const result = await getSubCategories();
      setSubCategories((result.subCategories || []).map(normalize));
      setError("");
    } catch (err) {
      console.error("Failed to fetch subcategories:", err);
      setError(err.message || "Could not load sub categories.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSubCategories();
  }, [fetchSubCategories]);

  const value = useMemo(() => {
    const find = (id) => subCategories.find((s) => String(s._id) === String(id));

    // Replace one item locally with what the server returned.
    const replace = (saved) =>
      setSubCategories((prev) =>
        prev.map((s) => (String(s._id) === String(saved._id) ? normalize(saved) : s))
      );

    // Same category + same name (case-insensitive) already exists?
    const isDuplicate = (payload, ignoreId) =>
      subCategories.some(
        (s) =>
          String(s._id) !== String(ignoreId) &&
          s.categoryId === payload.categoryId &&
          s.name.trim().toLowerCase() === payload.name.toLowerCase()
      );

    const addSubCategory = async (subCategory) => {
      const payload = toPayload(subCategory);
      if (!payload.categoryId) return fail("Please select a parent category.");
      if (!payload.name) return fail("Please enter a sub category name.");
      if (isDuplicate(payload)) return fail("This category already has a sub category with that name.");

      try {
        const result = await createSubCategory(payload);
        if (result.subCategory) {
          setSubCategories((prev) => [normalize(result.subCategory), ...prev]);
        }
        return { success: true, subCategory: result.subCategory };
      } catch (err) {
        return fail(err.message || "Failed to add sub category.");
      }
    };

    // updateSubCategory(id, data) or updateSubCategory(dataWithId)
    const updateSubCategory = async (id, updated) => {
      if (typeof id === "object" && updated === undefined) {
        updated = id;
        id = updated._id;
      }
      if (!id) return fail("Sub category ID is required.");

      const payload = toPayload({ ...find(id), ...updated });
      if (!payload.categoryId) return fail("Please select a parent category.");
      if (!payload.name) return fail("Please enter a sub category name.");
      if (isDuplicate(payload, id)) return fail("This category already has a sub category with that name.");

      try {
        const result = await updateSubCategoryAPI(id, payload);
        if (result.subCategory) replace(result.subCategory);
        return { success: true, subCategory: result.subCategory };
      } catch (err) {
        return fail(err.message || "Failed to update sub category.");
      }
    };

    const deleteSubCategory = async (id) => {
      try {
        await deleteSubCategoryAPI(id);
        setSubCategories((prev) => prev.filter((s) => String(s._id) !== String(id)));
        return { success: true };
      } catch (err) {
        return fail(err.message || "Failed to delete sub category.");
      }
    };

    const patch = async (id, changes) => {
      const item = find(id);
      if (!item) return fail("Sub category not found.");
      return updateSubCategory(id, { ...item, ...changes });
    };

    const toggleStatus = (id) =>
      patch(id, { status: find(id)?.status === "Active" ? "Inactive" : "Active" });

    const toggleFeatured = (id) => patch(id, { featured: !find(id)?.featured });

    const duplicateSubCategory = async (subCategory) => {
      // find a free "Name Copy", "Name Copy 2", ... in the same category
      const base = `${subCategory.name} Copy`;
      let name = base;
      let n = 2;
      while (isDuplicate({ name, categoryId: subCategory.categoryId })) {
        name = `${base} ${n++}`;
      }
      return addSubCategory({ ...subCategory, name, slug: "", featured: false });
    };

    // Run one request per item, report how many failed.
    const runBulk = async (ids, fn) => {
      const results = await Promise.allSettled(ids.map(fn));
      const failed = results.filter(
        (r) => r.status === "rejected" || r.value?.success === false
      ).length;
      return failed
        ? fail(`${failed} of ${ids.length} could not be updated.`)
        : { success: true };
    };

    const bulkDelete = (ids) => runBulk(ids, deleteSubCategory);
    const bulkActivate = (ids) => runBulk(ids, (id) => patch(id, { status: "Active" }));
    const bulkDeactivate = (ids) => runBulk(ids, (id) => patch(id, { status: "Inactive" }));
    const bulkFeature = (ids) => runBulk(ids, (id) => patch(id, { featured: true }));

    const total = subCategories.length;
    const active = subCategories.filter((s) => s.status === "Active").length;
    const inactive = total - active;
    const featured = subCategories.filter((s) => s.featured).length;

    return {
      subCategories,
      loading,
      error,
      fetchSubCategories,

      addSubCategory,
      updateSubCategory,
      deleteSubCategory,
      duplicateSubCategory,

      toggleStatus,
      toggleFeatured,

      bulkDelete,
      bulkActivate,
      bulkDeactivate,
      bulkFeature,

      // used by SubCategoryStats
      total,
      active,
      inactive,
      featured,
      // older names, kept for compatibility
      totalSubCategories: total,
      activeSubCategories: active,
      inactiveSubCategories: inactive,
    };
  }, [subCategories, loading, error, fetchSubCategories]);

  return (
    <SubCategoryContext.Provider value={value}>
      {children}
    </SubCategoryContext.Provider>
  );
}

export const useSubCategories = () => useContext(SubCategoryContext);
