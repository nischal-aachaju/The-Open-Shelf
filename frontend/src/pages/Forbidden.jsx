import { useLocation, useNavigate } from "react-router-dom";

const Forbidden = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const handleReturn = () => {
    const from = location.state?.from;
    navigate(from || "/", { replace: true });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950 px-4">
      <div className="text-center">
        <h1 className="text-8xl font-bold text-red-500">403</h1>
        <h2 className="mt-4 text-3xl font-semibold dark:text-white">
          Access Forbidden
        </h2>
        <p className="mt-3 text-gray-500 dark:text-gray-400">
          You don't have permission to access this page.
        </p>

        <button
          onClick={handleReturn}
          className="mt-6 rounded-lg bg-blue-600 px-6 py-3 text-white hover:bg-blue-700"
        >
          Return to Home
        </button>
      </div>
    </div>
  );
};

export default Forbidden;