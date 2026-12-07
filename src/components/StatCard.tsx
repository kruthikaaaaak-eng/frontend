interface StatCardProps {
  label: string;
  value: number;
  accent?: "teal" | "lime" | "ember";
}

export function StatCard({ label, value, accent = "teal" }: StatCardProps) {
  return <div className={`stat-card stat-${accent}`}><span>{label}</span><strong>{value.toString().padStart(2, "0")}</strong></div>;
}
