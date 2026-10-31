import { useState, useEffect } from "react";

interface Expense {
  id: number;
  amount: number;
  description: string;
  category: string;
  date: string;
}


export default function Dashboard() {
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [date, setDate] = useState("");
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [total, setTotal] = useState(0);
  const [filterMonth, setFilterMonth] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);

  function handleEditClick(exp: Expense) {
    setAmount((exp.amount / 100).toString());
    setDescription(exp.description);
    setCategory(exp.category);
    setDate(exp.date);
    setEditingId(exp.id);
  }

  useEffect(() => {
    async function fetchData() {
      const token = localStorage.getItem("token");
      const headers = { Authorization: "Bearer " + token };
      try {
        const expRes = await fetch(
          `http://localhost:3000/api/expenses${filterMonth ? `?month=${filterMonth}` : ""}`,
          {
            headers,
          },
        );
        const expData = await expRes.json();
        setExpenses(expData);

        const totRes = await fetch(
          `http://localhost:3000/api/expenses/total${filterMonth ? `?month=${filterMonth}` : ""}`,
          { headers },
        );
        const totData = await totRes.json();
        setTotal(totData.total);
      } catch (err) {
        console.error("Failed to fetch data", err);
      }
    }
    fetchData();
  }, [filterMonth]);

    async function handleAddExpense(e: React.FormEvent<HTMLFormElement>) {
      e.preventDefault();

      const url = editingId
        ? `http://localhost:3000/api/expenses/${editingId}`
        : "http://localhost:3000/api/expenses";
      const method = editingId ? "PUT" : "POST";

      const res = await fetch(url, {
        method: method,
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + localStorage.getItem("token"),
        },
        body: JSON.stringify({
          amount: Number(amount),
          description,
          category,
          date,
        }),
      });

      const savedExpense: Expense = await res.json();

      if (editingId) {
        // Find the old expense to calculate the new total accurately
        const oldExpense = expenses.find((exp) => exp.id === editingId);
        if (oldExpense) {
          setTotal(
            (prev) =>
              prev - oldExpense.amount / 100 + savedExpense.amount / 100,
          );
        }
        // Update the expense in the list
        setExpenses((prev) =>
          prev.map((exp) => (exp.id === editingId ? savedExpense : exp)),
        );
        setEditingId(null);
      } else {
        // Add new expense
        setExpenses((prev) => [savedExpense, ...prev]);
        setTotal((prev) => prev + savedExpense.amount / 100);
      }

      // Clear form
      setAmount("");
      setDescription("");
      setCategory("");
      setDate("");
    }
  async function handleDelete(id: number, amount: number) {
    const result = await fetch(`http://localhost:3000/api/expenses/${id}`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + localStorage.getItem("token"),
      },
    });
    setExpenses((prev) => prev.filter((exp) => exp.id !== id));
    setTotal((prev) => prev - amount / 100);
  }

  async function handleLogout() {
    localStorage.removeItem("token");

    window.location.reload();
  }

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold">My Expenses</h1>
          <button
            onClick={handleLogout}
            className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
          >
            Logout
          </button>
        </div>

        {/* Total Card */}
        <div className="bg-white p-6 rounded-lg shadow-md mb-6 text-center">
          <h2 className="text-xl text-gray-500">Total Spent</h2>
          <p className="text-4xl font-bold text-blue-600">
            ${total.toFixed(2)}
          </p>
        </div>

        {/* Add Expense Form */}
        <div className="bg-white p-6 rounded-lg shadow-md mb-6">
          <h3 className="text-lg font-bold mb-4">Add Expense</h3>
          <form className="grid grid-cols-2 gap-4" onSubmit={handleAddExpense}>
            <input
              type="text"
              placeholder="Amount ($)"
              value={amount}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setAmount(e.target.value)
              }
              className="border border-gray-300 p-2 rounded w-full"
            />
            <input
              type="text"
              placeholder="Description"
              value={description}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setDescription(e.target.value)
              }
              className="border border-gray-300 p-2 rounded w-full"
            />
            <input
              type="text"
              placeholder="Category"
              value={category}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setCategory(e.target.value)
              }
              className="border border-gray-300 p-2 rounded w-full"
            />
            <input
              type="date"
              value={date}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setDate(e.target.value)
              }
              className="border border-gray-300 p-2 rounded w-full"
            />
            <button
              type="submit"
              className="col-span-2 bg-blue-600 text-white p-2 rounded hover:bg-blue-700"
            >
              {editingId ? "Update Expense" : "Add Expense"}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setAmount("");
                  setDescription("");
                  setCategory("");
                  setDate("");
                }}
                className="col-span-2 bg-gray-500 text-white p-2 rounded hover:bg-gray-600 mt-2"
              >
                Cancel Edit
              </button>
            )}
          </form>
        </div>

        <input
          type="month"
          value={filterMonth}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
            setFilterMonth(e.target.value)
          }
          className="border border-gray-300 p-2 rounded mb-4 w-full"
        />

        {/* List Area */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          {expenses.length === 0 ? (
            <p className="text-gray-500 text-center">No expenses yet.</p>
          ) : (
            <ul className="divide-y divide-gray-200">
              {expenses.map((exp) => (
                <li
                  key={exp.id}
                  className="py-4 flex justify-between items-center"
                >
                  <div>
                    <p className="font-bold">{exp.description}</p>
                    <p className="text-sm text-gray-500">
                      {exp.category} • {exp.date}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="font-bold text-blue-600">
                      ${(exp.amount / 100).toFixed(2)}
                    </span>
                    <button
                      onClick={() => handleDelete(exp.id, exp.amount)}
                      className="text-red-500 hover:text-red-700 font-bold"
                    >
                      X
                    </button>
                    <button
                      onClick={() => handleEditClick(exp)}
                      className="text-blue-500 hover:text-blue-700 font-bold"
                    >
                      Edit
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
