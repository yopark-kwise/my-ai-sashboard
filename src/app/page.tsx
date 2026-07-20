export default function Home() {
  return (
    <div>
      <h1 className="text-3xl font-bold">
        Dashboard
      </h1>

      <p className="mt-3 text-gray-600">
        Welcome to your AI workspace.
      </p>

      <div className="grid grid-cols-3 gap-6 mt-8">

        <div className="bg-white p-6 rounded-xl shadow">
          <h3 className="font-bold">
            Lectures
          </h3>
          <p>12 created</p>
        </div>


        <div className="bg-white p-6 rounded-xl shadow">
          <h3 className="font-bold">
            AI Models
          </h3>
          <p>5 connected</p>
        </div>


        <div className="bg-white p-6 rounded-xl shadow">
          <h3 className="font-bold">
            Projects
          </h3>
          <p>8 active</p>
        </div>

      </div>
    </div>
  );
}
