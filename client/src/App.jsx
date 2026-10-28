import { useEffect, useState } from "react";

function App() {
  const [health, setHealth] = useState("Loading...");

  useEffect(() => {
    fetch("http://localhost:3000/api/health")
      .then((res) => res.json())
      .then((data) => setHealth(data.status))
      .catch((err) => setHealth("Error"));
  }, []);

  return (
    <div className="flex justify-center items-center h-screen text-2xl font-bold">
      Backend Status: {health}
    </div>
  );
}

export default App;
