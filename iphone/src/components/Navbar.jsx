import { Link } from "react-router-dom";
import { appleImg, bagImg, searchImg } from "../utils";

const navLinks = [
  { name: "Store", url: "/store" },
  { name: "Mac", url: "/mac" },
  { name: "Status", url: "/status" },
  { name: "Admin", url: "/admin" },
];

const Navbar = () => {
  return (
    <header className="w-full py-5 sm:px-10 px-5 flex justify-between items-center bg-black">
      <nav className="w-full flex items-center screen-max-width">
        <Link to="/">
          <img src={appleImg} alt="Apple" width={24} height={24} />
        </Link>

        <div className="flex flex-1 justify-center gap-6 max-sm:hidden">
          {navLinks.map((nav) => (
            <Link
              key={nav.name}
              to={nav.url}
              className="text-sm text-gray-400 hover:text-white transition-colors"
            >
              {nav.name}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-6 max-sm:flex-1 max-sm:justify-end">
          <button className="p-1 hover:text-white transition-colors">
            <img src={searchImg} alt="Search" width={20} height={20} />
          </button>

          <Link to="/booking" className="p-1 hover:text-white transition-colors">
            <img src={bagImg} alt="Bag" width={20} height={20} />
          </Link>
        </div>
      </nav>
    </header>
  );
};

export default Navbar;
