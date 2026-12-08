import { Link } from "react-router-dom";

function NotFound() {
  return (
    <section className="min-h-[60vh] flex flex-col items-center justify-center text-center px-6 py-20">
      <p className="text-pink-500 font-semibold tracking-[4px] uppercase">404</p>

      <h1 className="text-4xl md:text-5xl font-bold mt-3">Page not found</h1>

      <p className="text-gray-500 mt-4 max-w-md">
        Sorry, we couldn't find that page. It may have been moved or the link
        may be wrong.
      </p>

      <div className="flex gap-4 mt-8 flex-wrap justify-center">
        <Link
          to="/"
          className="bg-pink-500 hover:bg-pink-600 text-white px-8 py-3 rounded-full font-semibold transition"
        >
          Go Home
        </Link>
        <Link
          to="/shop"
          className="border border-pink-300 text-pink-600 hover:bg-pink-50 px-8 py-3 rounded-full font-semibold transition"
        >
          Visit Shop
        </Link>
      </div>
    </section>
  );
}

export default NotFound;
