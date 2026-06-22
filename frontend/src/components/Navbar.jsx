import { Link, useNavigate } from "react-router-dom";
import useAuthStore from "../store/authStore";

export default function Navbar() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="bg-white border-b border-gray-100 px-6 py-3 flex items-center justify-between sticky top-0 z-10">
      <Link to="/dashboard" className="font-bold text-primary-700 text-lg">
        AI Career Prep
      </Link>
      <div className="flex items-center gap-4 text-sm">
        <Link to="/dashboard" className="text-gray-600 hover:text-primary-600">
          Dashboard
        </Link>
        <Link to="/resume" className="text-gray-600 hover:text-primary-600">
          Resume
        </Link>
        <Link to="/interview" className="text-gray-600 hover:text-primary-600">
          Mock Interview
        </Link>
        <span className="text-gray-400">|</span>
        <span className="text-gray-700 font-medium">{user?.name}</span>
        <button
          onClick={handleLogout}
          className="text-red-500 hover:text-red-600 font-medium"
        >
          Logout
        </button>
      </div>
    </nav>
  );
}
