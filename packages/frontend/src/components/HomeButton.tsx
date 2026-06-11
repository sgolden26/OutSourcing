import { Link } from "react-router-dom";

export default function HomeButton() {
  return (
    <Link
      to="/"
      className="p-2 text-gray-400 hover:text-gray-900 transition-colors"
      aria-label="Home"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M3 9.5 12 3l9 6.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1V9.5z" />
      </svg>
    </Link>
  );
}
