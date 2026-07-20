export default function Sidebar() {
  return (
    <aside className="w-64 bg-gray-900 text-white min-h-screen p-5">
      <h1 className="text-xl font-bold mb-8">
        AI Dashboard
      </h1>

      <nav className="space-y-3">
        <a className="block hover:bg-gray-700 p-2 rounded">
          Dashboard
        </a>

        <a
          href="/lecture-studio"
          className="block hover:bg-gray-700 p-2 rounded"
        >
          Lecture Studio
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
