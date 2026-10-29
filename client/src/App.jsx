import Login from "./Login";
import Dashboard from "./Dashboard";

export default function App() {
  const token = localStorage.getItem("token");

  if (token) {
    return <Dashboard />;
  }

  return <Login />;
}
