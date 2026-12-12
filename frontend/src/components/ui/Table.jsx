export default function Table({ columns, rows, keyField = "id", emptyMessage = "No records yet.", loading }) {
  if (loading) return <div className="p-8 text-center text-sm text-on-surface-variant">Loading…</div>;
  if (!rows || rows.length === 0) return <div className="p-8 text-center text-sm text-on-surface-variant">{emptyMessage}</div>;

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="bg-surface-subtle border-b border-outline">
          <tr>
            {columns.map((col) => (
              <th key={col.key} className={`px-4 py-3 font-mono text-xs uppercase tracking-wider text-on-surface-variant ${col.align === "right" ? "text-right" : "text-left"}`}>
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={row[keyField] ?? i} className={i % 2 === 0 ? "bg-white" : "bg-surface-canvas"}>
              {columns.map((col) => (
                <td key={col.key} className={`px-4 py-3 h-11 text-ink ${col.align === "right" ? "text-right font-mono" : ""}`}>
                  {col.render ? col.render(row) : row[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}