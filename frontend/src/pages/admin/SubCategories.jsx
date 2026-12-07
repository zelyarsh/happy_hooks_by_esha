import { useState } from "react";

import SubCategoryHeader from "../../components/admin/subCategory/SubCategoryHeader";
import SubCategoryStats from "../../components/admin/subCategory/SubCategoryStats";
import SubCategoryToolbar from "../../components/admin/subCategory/SubCategoryToolbar";
import SubCategoryTable from "../../components/admin/subCategory/SubCategoryTable";
import SubCategoryModal from "../../components/admin/subCategory/SubCategoryModal";

import { useSubCategories } from "../../context/SubCategoryContext";
import { useToast } from "../../context/ToastContext";

function SubCategories() {
  const { addSubCategory } = useSubCategories();
  const { showToast } = useToast();

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [open, setOpen] = useState(false);

  return (
    <div className="space-y-8">
      <SubCategoryHeader />

      <SubCategoryStats />

      <SubCategoryToolbar
        search={search}
        setSearch={setSearch}
        categoryFilter={categoryFilter}
        setCategoryFilter={setCategoryFilter}
        statusFilter={statusFilter}
        setStatusFilter={setStatusFilter}
        onAdd={() => setOpen(true)}
      />

      <SubCategoryTable
        search={search}
        categoryFilter={categoryFilter}
        statusFilter={statusFilter}
      />

      <SubCategoryModal
        open={open}
        subCategory={null}
        defaultCategoryId={categoryFilter}
        onClose={() => setOpen(false)}
        onSave={async (data) => {
          const result = await addSubCategory(data);

          if (result.success) {
            showToast({ type: "success", title: "Sub category added", message: `"${data.name}" was created.` });
            setOpen(false);
          } else {
            showToast({ type: "error", title: "Could not save", message: result.message });
          }
        }}
      />
    </div>
  );
}

export default SubCategories;
