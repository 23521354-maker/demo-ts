import React, { useEffect, useMemo, useState } from "react";

/** ---- Types ---- */
type Product = {
  id: string;
  name: string;
};

type SortDir = "asc" | "desc";

/** ---- Utils ---- */
const STORAGE_KEY = "ts-demo-products";
const normalize = (s: string) => s.trim().toLowerCase().replace(/\s+/g, " ");

function uid() {
  return Math.random().toString(36).slice(2, 9);
}

/** ---- App ---- */
export default function App() {
  // state
  const [products, setProducts] = useState<Product[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as Product[]) : [
        { id: uid(), name: "Laptop" },
        { id: uid(), name: "GPU" },
        { id: uid(), name: "SSD" },
        { id: uid(), name: "RAM DDR5" },
      ];
    } catch {
      return [];
    }
  });

  const [input, setInput] = useState("");
  const [query, setQuery] = useState("");
  const [sortDir, setSortDir] = useState<SortDir>("asc");
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState("");

  // persist
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
  }, [products]);

  // derived list: search + sort (stable)
  const visible = useMemo(() => {
    const q = normalize(query);
    const filtered = q
      ? products.filter(p => normalize(p.name).includes(q))
      : products.slice();

    filtered.sort((a, b) =>
      sortDir === "asc"
        ? a.name.localeCompare(b.name, "vi")
        : b.name.localeCompare(a.name, "vi")
    );
    return filtered;
  }, [products, query, sortDir]);

  /** ---- handlers ---- */
  const addProduct = () => {
    const raw = input;
    const name = raw.trim();
    if (!name) {
      setError("Vui lòng nhập tên sản phẩm.");
      return;
    }
    const key = normalize(name);
    const dup = products.some(p => normalize(p.name) === key);
    if (dup) {
      setError("Sản phẩm đã tồn tại.");
      return;
    }
    setProducts(prev => [...prev, { id: uid(), name }]);
    setInput("");
    setError(null);
  };

  const removeProduct = (id: string) => {
    setProducts(prev => prev.filter(p => p.id !== id));
    if (editingId === id) {
      setEditingId(null);
      setEditingText("");
    }
  };

  const startEdit = (p: Product) => {
    setEditingId(p.id);
    setEditingText(p.name);
    setError(null);
  };

  const saveEdit = (id: string) => {
    const name = editingText.trim();
    if (!name) {
      setError("Tên sản phẩm không được rỗng.");
      return;
    }
    const key = normalize(name);
    const dup = products.some(p => p.id !== id && normalize(p.name) === key);
    if (dup) {
      setError("Tên mới bị trùng với sản phẩm khác.");
      return;
    }
    setProducts(prev => prev.map(p => (p.id === id ? { ...p, name } : p)));
    setEditingId(null);
    setEditingText("");
    setError(null);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditingText("");
  };

  const toggleSort = () => {
    setSortDir(prev => (prev === "asc" ? "desc" : "asc"));
  };

  /** ---- UI ---- */
  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h1 style={styles.title}>Quản lý linh kiện (TypeScript)</h1>

        {/* Actions row */}
        <div style={styles.row}>
          <div style={styles.inputGroup}>
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") addProduct();
                if (e.key === "Escape") setInput("");
              }}
              placeholder="Thêm sản phẩm (ví dụ: Mainboard)"
              style={styles.input}
            />
            <button onClick={addProduct} style={styles.primaryBtn}>Thêm</button>
          </div>

          <div style={styles.inputGroup}>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm kiếm…"
              style={styles.input}
            />
            <button onClick={toggleSort} style={styles.btn}>
              Sắp xếp: {sortDir === "asc" ? "A→Z" : "Z→A"}
            </button>
          </div>
        </div>

        {error && <p style={styles.error}>{error}</p>}

        {/* List */}
        <ul style={styles.list}>
          {visible.map((p) => (
            <li key={p.id} style={styles.listItem}>
              {editingId === p.id ? (
                <div style={styles.editRow}>
                  <input
                    autoFocus
                    value={editingText}
                    onChange={(e) => setEditingText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") saveEdit(p.id);
                      if (e.key === "Escape") cancelEdit();
                    }}
                    style={styles.input}
                  />
                  <button onClick={() => saveEdit(p.id)} style={styles.primaryBtn}>Lưu</button>
                  <button onClick={cancelEdit} style={styles.btn}>Huỷ</button>
                </div>
              ) : (
                <div style={styles.itemRow}>
                  <span>{p.name}</span>
                  <div style={styles.itemActions}>
                    <button onClick={() => startEdit(p)} style={styles.btn}>Sửa</button>
                    <button onClick={() => removeProduct(p.id)} style={styles.dangerBtn}>Xoá</button>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>

        {/* Empty state */}
        {visible.length === 0 && (
          <div style={styles.empty}>
            Không có sản phẩm phù hợp.
          </div>
        )}
      </div>
    </div>
  );
}

/** ---- Inline styles: đơn giản, căn giữa ---- */
const styles: Record<string, React.CSSProperties> = {
  page: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "#f5f7fb",
    padding: 24,
  },
  card: {
    width: "min(900px, 100%)",
    background: "#fff",
    borderRadius: 16,
    padding: 20,
    boxShadow: "0 8px 28px rgba(0,0,0,0.08)",
  },
  title: {
    margin: "4px 0 16px",
    textAlign: "center",
    fontSize: 24,
  },
  row: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: 12,
    marginBottom: 12,
  },
  inputGroup: {
    display: "flex",
    gap: 8,
  },
  input: {
    flex: 1,
    padding: "10px 12px",
    borderRadius: 10,
    border: "1px solid #d9dbe0",
    outline: "none",
  },
  btn: {
    padding: "10px 14px",
    borderRadius: 10,
    border: "1px solid #d9dbe0",
    background: "#fff",
    cursor: "pointer",
  },
  primaryBtn: {
    padding: "10px 14px",
    borderRadius: 10,
    border: "1px solid #3b82f6",
    background: "#3b82f6",
    color: "#fff",
    cursor: "pointer",
  },
  dangerBtn: {
    padding: "8px 12px",
    borderRadius: 10,
    border: "1px solid #ef4444",
    background: "#ef4444",
    color: "#fff",
    cursor: "pointer",
  },
  error: {
    color: "#dc2626",
    margin: "6px 0 0",
    textAlign: "center",
  },
  list: {
    listStyle: "none",
    margin: 0,
    marginTop: 12,
    padding: 0,
    display: "grid",
    gap: 8,
  },
  listItem: {
    border: "1px solid #e6e8ee",
    borderRadius: 12,
    padding: 10,
  },
  itemRow: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  itemActions: {
    display: "flex",
    gap: 8,
  },
  editRow: {
    display: "flex",
    gap: 8,
  },
  empty: {
    textAlign: "center",
    padding: 16,
    color: "#6b7280",
  },
};
