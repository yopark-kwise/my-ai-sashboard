export default function Sidebar() {
  return (
    <aside className="w-64 bg-gray-900 text-white min-h-screen p-5">
      <h1 className="text-xl font-bold mb-8">
        AI Dashboard
      </h1>

      <nav className="space-y-3">
        <a className="block hover:bg-gray-700 p-2 rounded">
          Home
        </a>

        <a
          href="/lecture-studio"
          className="block hover:bg-gray-700 p-2 rounded"
        >
          Research Studio
        </a>

        <a
          href="/forecast-story-studio"
          className="block hover:bg-gray-700 p-2 rounded"
        >
          Forecast Story Studio
        </a>

        <a
          href="/ncma-studio"
          className="block hover:bg-gray-700 p-2 rounded"
        >
          NCMA Studio
        </a>

        <a
          href="/daily-work-studio"
          className="block hover:bg-gray-700 p-2 rounded"
        >
          Daily Work Studio
        </a>

        <a className="block hover:bg-gray-700 p-2 rounded">
          AI Chat
        </a>

        <a className="block hover:bg-gray-700 p-2 rounded">
          Settings
        </a>
      </nav>
    </aside>
  );
}
