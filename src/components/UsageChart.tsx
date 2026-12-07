import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export interface BookingDay {
  day: string;
  count: number;
}

export function UsageChart({ data }: { data: BookingDay[] }) {
  return (
    <div className="chart-wrap">
      {data.length === 0 ? <p className="chart-empty">Your booking activity will appear here.</p> : (
        <ResponsiveContainer width="100%" height={142}>
          <LineChart data={data} margin={{ top: 10, right: 6, bottom: 0, left: -20 }}>
            <CartesianGrid stroke="rgba(255,255,255,.07)" vertical={false} />
            <XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fill: "#737a80", fontSize: 9, fontFamily: "JetBrains Mono" }} />
            <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fill: "#737a80", fontSize: 9, fontFamily: "JetBrains Mono" }} />
            <Tooltip
              contentStyle={{ background: "#111619", border: "1px solid rgba(255,255,255,.12)", borderRadius: 3, color: "#fff", fontSize: 11 }}
              labelStyle={{ color: "#8b9096", fontFamily: "JetBrains Mono" }}
              itemStyle={{ color: "#d6f23a" }}
            />
            <Line type="stepAfter" dataKey="count" stroke="#d6f23a" strokeWidth={2} dot={{ r: 2, fill: "#d6f23a", strokeWidth: 0 }} activeDot={{ r: 4, fill: "#d6f23a", stroke: "#0e1114", strokeWidth: 2 }} />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
