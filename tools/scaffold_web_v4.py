import os

def create_file(path, content):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf-8") as f:
        f.write(content.strip() + "\n")
    print(f"Created: {path}")

def scaffold_frontend():
    base_dir = "apps/web/src/app/en/v4-dashboard"
    
    page_code = """
import { Suspense } from "react";

async function getDashboardData() {
  // In production, this points to our V4 API
  const res = await fetch('http://localhost:8000/api/v4/dashboard/site-123/brief', { cache: 'no-store' });
  if (!res.ok) {
    throw new Error('Failed to fetch data');
  }
  return res.json();
}

export default async function V4DashboardPage() {
  const data = await getDashboardData();
  
  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 font-sans">
      <header>
        <h1 className="text-3xl font-bold tracking-tight">URJASUTRA V4 INTELLIGENCE</h1>
        <p className="text-gray-500">Site: {data.site_id} | Confidence: {data.data_quality.overall_confidence * 100}%</p>
      </header>

      <section className="grid grid-cols-4 gap-4">
        <div className="p-4 border rounded shadow-sm bg-white">
          <p className="text-sm text-gray-500">Current Cost</p>
          <p className="text-2xl font-bold">₹{data.energy_state.current_cost}</p>
        </div>
        <div className="p-4 border rounded shadow-sm bg-white">
          <p className="text-sm text-gray-500">Consumption</p>
          <p className="text-2xl font-bold">{data.energy_state.consumption_kwh} kWh</p>
        </div>
        <div className="p-4 border rounded shadow-sm bg-white">
          <p className="text-sm text-gray-500">Demand</p>
          <p className="text-2xl font-bold">{data.energy_state.demand_kva} kVA</p>
        </div>
        <div className="p-4 border rounded shadow-sm bg-white">
          <p className="text-sm text-gray-500">Power Factor</p>
          <p className="text-2xl font-bold">{data.energy_state.pf}</p>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-bold border-b pb-2">REASONING ENGINE</h2>
        
        <div className="bg-gray-50 p-4 rounded border">
          <h3 className="font-bold text-gray-700">1. WHAT CHANGED? (OBSERVE)</h3>
          <p className="mt-1">{data.reasoning.observe}</p>
        </div>

        <div className="bg-gray-50 p-4 rounded border">
          <h3 className="font-bold text-gray-700">2. WHY? (EXPLAIN & DIAGNOSE)</h3>
          <p className="mt-1">{data.reasoning.explain} {data.reasoning.diagnose}</p>
        </div>
        
        <div className="bg-blue-50 p-4 rounded border border-blue-200">
          <h3 className="font-bold text-blue-800">NEXT BEST ACTION (RECOMMEND)</h3>
          <p className="font-semibold">{data.next_best_action.action}</p>
          <p className="text-sm mt-1">{data.next_best_action.reason}</p>
        </div>
        
        <div className="bg-yellow-50 p-4 rounded border border-yellow-200">
          <h3 className="font-bold text-yellow-800">UNKNOWN (VERIFY)</h3>
          <ul className="list-disc pl-5 mt-1 text-sm text-yellow-900">
            {data.unknowns.map((u, i) => (
              <li key={i}>{u}</li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
"""
    create_file(f"{base_dir}/page.tsx", page_code)

if __name__ == "__main__":
    scaffold_frontend()
