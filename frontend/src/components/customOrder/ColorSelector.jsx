import { FaCheck } from "react-icons/fa";

const colors = [
  { name: "Pink", color: "#ec4899" },
  { name: "White", color: "#ffffff", border: true },
  { name: "Red", color: "#ef4444" },
  { name: "Purple", color: "#9333ea" },
  { name: "Blue", color: "#3b82f6" },
  { name: "Yellow", color: "#facc15" },
  { name: "Orange", color: "#f97316" },
  { name: "Green", color: "#22c55e" },
  { name: "Brown", color: "#8b5a2b" },
  {
    name: "Multi Color",
    color: "linear-gradient(45deg,#ec4899,#facc15,#22c55e,#3b82f6)",
  },
];

// Turn the chosen swatches + the customer's own colour into one readable
// string for the order, e.g. "Pink, White, Mint green (#98ff98)".
export function describeColors({ colors = [], customColor = "", customShade = "" }) {
  const parts = [...colors];
  const text = customColor.trim();
  if (text && customShade) parts.push(`${text} (${customShade})`);
  else if (text) parts.push(text);
  else if (customShade) parts.push(`Custom shade ${customShade}`);
  return parts.join(", ");
}

function ColorSelector({ value, onChange }) {
  const { colors: selected = [], customColor = "", customShade = "" } = value;

  const update = (patch) => onChange({ ...value, ...patch });

  const toggle = (name) =>
    update({
      colors: selected.includes(name)
        ? selected.filter((c) => c !== name)
        : [...selected, name],
    });

  const summary = describeColors(value);

  return (
    <div>
      <label className="block font-semibold text-lg mb-1">Choose Color</label>
      <p className="text-gray-500 text-sm mb-5">
        Tap one or more colors, or write your own below.
      </p>

      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-5">
        {colors.map((item) => {
          const isOn = selected.includes(item.name);
          return (
            <button
              key={item.name}
              type="button"
              aria-pressed={isOn}
              onClick={() => toggle(item.name)}
              className={`flex flex-col items-center transition duration-300 ${
                isOn ? "scale-110" : "hover:scale-105"
              }`}
            >
              <div
                style={{ background: item.color }}
                className={`relative w-14 h-14 rounded-full shadow-lg flex items-center justify-center ${
                  item.border ? "border" : ""
                } ${isOn ? "ring-4 ring-pink-400" : ""}`}
              >
                {isOn && (
                  <FaCheck
                    className={item.name === "White" || item.name === "Yellow" ? "text-pink-500" : "text-white"}
                  />
                )}
              </div>
              <span className="text-sm mt-3 text-center">{item.name}</span>
            </button>
          );
        })}

      </div>

      {/* Preferred Color: the customer's own colour, always visible */}
      <div className="mt-8">
          <label htmlFor="custom-color" className="block font-semibold mb-2">
            Preferred Color <span className="font-normal text-gray-400">(optional)</span>
          </label>

          <div className="flex gap-3 items-stretch">
            <input
              id="custom-color"
              type="text"
              maxLength={80}
              value={customColor}
              onChange={(e) => update({ customColor: e.target.value })}
              placeholder="e.g. Mint green, baby blue, lavender"
              className="flex-1 border rounded-2xl p-4 focus:border-pink-500 outline-none"
            />

            <label
              title="Pick an exact shade (optional)"
              className="relative w-16 rounded-2xl border bg-white flex items-center justify-center cursor-pointer overflow-hidden"
            >
              <span
                className="w-8 h-8 rounded-full border"
                style={{
                  background:
                    customShade ||
                    "conic-gradient(red, yellow, lime, aqua, blue, magenta, red)",
                }}
              />
              <input
                type="color"
                value={customShade || "#ec4899"}
                onChange={(e) => update({ customShade: e.target.value })}
                className="absolute inset-0 opacity-0 cursor-pointer"
                aria-label="Pick an exact shade"
              />
            </label>
          </div>

          <div className="flex justify-between items-center mt-2 text-sm text-gray-500">
            <span>Not in the list? Write it here, or tap the circle to pick an exact shade.</span>
            {customShade && (
              <button
                type="button"
                onClick={() => update({ customShade: "" })}
                className="text-pink-500 hover:underline"
              >
                Clear shade
              </button>
            )}
          </div>
      </div>

      {summary && (
        <p className="mt-4 text-sm">
          <span className="text-gray-500">Selected: </span>
          <span className="font-semibold">{summary}</span>
        </p>
      )}
    </div>
  );
}

export default ColorSelector;
