function SubCategoryPagination({ page, pageSize, total, onPageChange }) {
  if (total === 0) return null;

  const pages = Math.max(1, Math.ceil(total / pageSize));
  const from = (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);

  return (
    <div className="flex justify-between items-center mt-8 flex-wrap gap-4">
      <p className="text-gray-500">
        Showing {from} - {to} of {total} sub categories
      </p>

      {pages > 1 && (
        <div className="flex gap-2 flex-wrap">
          <button
            onClick={() => onPageChange(page - 1)}
            disabled={page === 1}
            className="border px-5 py-2 rounded-xl disabled:opacity-40"
          >
            Previous
          </button>

          {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
            <button
              key={n}
              onClick={() => onPageChange(n)}
              className={`px-4 py-2 rounded-xl ${
                n === page ? "bg-pink-500 text-white" : "border hover:bg-pink-50"
              }`}
            >
              {n}
            </button>
          ))}

          <button
            onClick={() => onPageChange(page + 1)}
            disabled={page === pages}
            className="border px-5 py-2 rounded-xl disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}

export default SubCategoryPagination;
