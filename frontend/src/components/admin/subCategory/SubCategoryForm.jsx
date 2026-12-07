import { useState } from "react";
import { FaCloudUploadAlt, FaTrash } from "react-icons/fa";

import { useCategories } from "../../../context/CategoryContext";
import { useSubCategories } from "../../../context/SubCategoryContext";
import { uploadFile } from "../../../services/uploadService";
import { slugify } from "../../../utils/image";

const emptyForm = {
  categoryId: "",
  name: "",
  slug: "",
  description: "",
  image: "",
  featured: false,
  status: "Active",
  displayOrder: 1,
};

function fromSubCategory(sc) {
  return {
    categoryId: sc.categoryId || sc.category?._id || "",
    name: sc.name || "",
    slug: sc.slug || "",
    description: sc.description || "",
    image: sc.image || "",
    featured: Boolean(sc.featured),
    status: sc.status || "Active",
    displayOrder: sc.displayOrder || 1,
  };
}

function SubCategoryForm({ subCategory, defaultCategoryId = "", onSave, onClose }) {
  const { categories } = useCategories();
  const { subCategories } = useSubCategories();

  // Filled straight from props: the modal remounts this form each time it opens.
  const [form, setForm] = useState(() =>
    subCategory ? fromSubCategory(subCategory) : { ...emptyForm, categoryId: defaultCategoryId }
  );
  const [errors, setErrors] = useState({});
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => {
    const { name, value, checked, type } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
      ...(name === "name" ? { slug: slugify(value) } : {}),
    }));

    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleImage = async (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;

    setUploading(true);
    try {
      const url = await uploadFile(file); // compressed before upload
      setForm((prev) => ({ ...prev, image: url }));
      setErrors((prev) => ({ ...prev, image: undefined }));
    } catch (error) {
      setErrors((prev) => ({ ...prev, image: `Upload failed: ${error.message}` }));
    } finally {
      setUploading(false);
    }
  };

  const validate = () => {
    const next = {};
    const name = form.name.trim();

    if (!form.categoryId) next.categoryId = "Please select a parent category.";
    if (!name) next.name = "Name is required.";

    const duplicate = subCategories.some(
      (item) =>
        String(item._id) !== String(subCategory?._id) &&
        item.categoryId === String(form.categoryId) &&
        item.name.trim().toLowerCase() === name.toLowerCase()
    );
    if (name && duplicate) next.name = "This category already has a sub category with that name.";

    if (Number(form.displayOrder) < 1) next.displayOrder = "Display order must be 1 or more.";

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submit = async (e) => {
    e.preventDefault();
    if (uploading || saving || !validate()) return;

    setSaving(true);
    try {
      await onSave({
        ...form,
        name: form.name.trim(),
        slug: form.slug || slugify(form.name),
        displayOrder: Number(form.displayOrder) || 1,
      });
    } finally {
      setSaving(false);
    }
  };

  const inputClass = (err) =>
    `w-full border rounded-xl p-3 mt-2 outline-none focus:ring-2 focus:ring-pink-200 ${
      err ? "border-red-400" : "focus:border-pink-500"
    }`;

  const fieldError = (field) =>
    errors[field] ? <p className="text-red-500 text-sm mt-1">{errors[field]}</p> : null;

  return (
    <form onSubmit={submit} className="space-y-6" noValidate>
      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <label className="font-semibold text-gray-700">Parent Category *</label>
          <select
            name="categoryId"
            value={form.categoryId}
            onChange={handleChange}
            className={inputClass(errors.categoryId)}
          >
            <option value="">Select Category</option>
            {categories.map((category) => (
              <option key={category._id} value={category._id}>
                {category.name}
                {category.status === "Inactive" ? " (inactive)" : ""}
              </option>
            ))}
          </select>
          {fieldError("categoryId")}
        </div>

        <div>
          <label className="font-semibold text-gray-700">Sub Category Name *</label>
          <input
            type="text"
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="e.g. Crochet Roses"
            className={inputClass(errors.name)}
          />
          {fieldError("name")}
        </div>

        <div>
          <label className="font-semibold text-gray-700">Slug</label>
          <input
            value={form.slug}
            readOnly
            className="w-full border rounded-xl p-3 mt-2 bg-gray-100 text-gray-500 cursor-not-allowed"
          />
        </div>

        <div>
          <label className="font-semibold text-gray-700">Display Order</label>
          <input
            type="number"
            min="1"
            name="displayOrder"
            value={form.displayOrder}
            onChange={handleChange}
            className={inputClass(errors.displayOrder)}
          />
          {fieldError("displayOrder")}
        </div>
      </div>

      <div>
        <label className="font-semibold text-gray-700">Description</label>
        <textarea
          rows={3}
          name="description"
          value={form.description}
          onChange={handleChange}
          placeholder="Describe this sub category..."
          className={inputClass(false)}
        />
      </div>

      <div>
        <label className="font-semibold text-gray-700">Image</label>

        <div className="flex items-start gap-5 mt-2">
          {form.image ? (
            <div className="relative">
              <img
                src={form.image}
                alt="Preview"
                className="w-36 h-36 rounded-2xl object-cover border shadow-sm"
              />
              <button
                type="button"
                onClick={() => setForm((prev) => ({ ...prev, image: "" }))}
                className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-red-500 text-white flex items-center justify-center hover:bg-red-600"
                aria-label="Remove image"
              >
                <FaTrash size={12} />
              </button>
            </div>
          ) : null}

          <label
            className={`flex-1 border-2 border-dashed border-pink-300 rounded-2xl h-36 flex flex-col items-center justify-center text-center hover:bg-pink-50 transition ${
              uploading ? "cursor-wait opacity-60" : "cursor-pointer"
            }`}
          >
            <FaCloudUploadAlt className="text-4xl text-pink-500" />
            <span className="font-semibold mt-2">
              {uploading ? "Uploading..." : form.image ? "Replace image" : "Upload image"}
            </span>
            <span className="text-xs text-gray-400 mt-1">JPG, PNG or WEBP</span>
            <input type="file" accept="image/*" hidden disabled={uploading} onChange={handleImage} />
          </label>
        </div>
        {fieldError("image")}
      </div>

      <div className="flex items-center gap-10">
        <label className="flex items-center gap-2 font-semibold text-gray-700 cursor-pointer">
          <input
            type="checkbox"
            name="featured"
            checked={form.featured}
            onChange={handleChange}
            className="w-4 h-4 accent-pink-500"
          />
          Featured
        </label>

        <select
          name="status"
          value={form.status}
          onChange={handleChange}
          className="border rounded-xl px-5 py-3 focus:outline-pink-500"
        >
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
        </select>
      </div>

      <div className="flex justify-end gap-4 pt-6 border-t mt-8">
        <button
          type="button"
          onClick={onClose}
          className="border border-gray-300 px-6 py-3 rounded-xl hover:bg-gray-50 transition-colors"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={uploading || saving}
          className="bg-pink-500 hover:bg-pink-600 text-white px-8 py-3 rounded-xl transition-colors font-medium disabled:opacity-60"
        >
          {saving ? "Saving..." : subCategory ? "Update Sub Category" : "Save Sub Category"}
        </button>
      </div>
    </form>
  );
}

export default SubCategoryForm;
