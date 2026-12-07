import {
  FaSeedling,
  FaGift,
  FaKey,
  FaPaw,
  FaLeaf,
  FaHome,
  FaHeart,
} from "react-icons/fa";

import { useCategories } from "../../context/CategoryContext";

// Icon used when a category has no image, picked from words in its name
const ICONS = [
  [/bouquet|flower|rose|tulip/i, FaSeedling],
  [/plush|toy|bear|bunny|amigurumi/i, FaPaw],
  [/pot|plant|leaf/i, FaLeaf],
  [/key/i, FaKey],
  [/gift|box/i, FaGift],
  [/decor|home/i, FaHome],
];

function iconFor(name) {
  const match = ICONS.find(([pattern]) => pattern.test(name));
  return match ? match[1] : FaHeart;
}

// Product types come from the categories managed in Admin → Categories.
// Only active categories are shown, in their display order.
function ProductTypeCards({ selectedProduct, setSelectedProduct }) {
  const { categories } = useCategories();

  const types = categories
    .filter((c) => c.status === "Active")
    .sort((a, b) => (Number(a.displayOrder) || 0) - (Number(b.displayOrder) || 0));

  return (
    <div>
      <label className="block text-lg font-semibold mb-5">
        Choose Product Type
      </label>

      {types.length === 0 ? (
        <div className="rounded-3xl border-2 border-dashed border-pink-200 p-8 text-center text-gray-500">
          No product types are available right now. Please contact us with
          your idea instead.
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-5">
          {types.map((type) => {
            const selected = selectedProduct === type.name;
            const Icon = iconFor(type.name);

            return (
              <button
                key={type._id ?? type.id}
                type="button"
                onClick={() => setSelectedProduct(type.name)}
                aria-pressed={selected}
                title={type.description || type.name}
                className={`rounded-3xl border-2 p-6 transition-all duration-300 group
                ${
                  selected
                    ? "border-pink-500 bg-pink-50 shadow-xl scale-105"
                    : "border-gray-200 hover:border-pink-300 hover:shadow-lg hover:-translate-y-1"
                }`}
              >
                {type.image ? (
                  <img
                    src={type.image}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className={`w-16 h-16 rounded-full mx-auto object-cover transition-all duration-300 ring-4 ${
                      selected ? "ring-pink-500" : "ring-pink-100 group-hover:ring-pink-300"
                    }`}
                  />
                ) : (
                  <div
                    className={`w-16 h-16 rounded-full mx-auto flex items-center justify-center transition-all duration-300
                    ${
                      selected
                        ? "bg-pink-500 text-white"
                        : "bg-pink-100 text-pink-500 group-hover:bg-pink-500 group-hover:text-white"
                    }`}
                  >
                    <Icon size={30} />
                  </div>
                )}

                <h3 className="font-bold text-lg mt-5">{type.name}</h3>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default ProductTypeCards;
