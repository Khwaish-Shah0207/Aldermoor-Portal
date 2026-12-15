export const metadata = { title: "Setup required" };

const VARS = ["NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_ANON_KEY", "SUPABASE_SERVICE_ROLE_KEY"];

export default function Setup() {
  const missing = VARS.filter((v) => !process.env[v]);
  return (
    <div className="mx-auto mt-24 max-w-lg rounded-[10px] border border-stroke bg-white p-8 shadow-elevated">
      <h1 className="text-xl font-semibold text-heading">Setup required</h1>
      <p className="mt-2 text-sm text-body">
        The portal needs Supabase credentials before it can run. Copy <code>.env.example</code> to <code>.env.local</code> (or add the variables in Vercel → Settings → Environment Variables) and restart.
      </p>
      <ul className="mt-4 space-y-1 text-sm">
        {VARS.map((v) => (
          <li key={v} className="font-mono">{missing.includes(v) ? "✗" : "✓"} {v}</li>
        ))}
      </ul>
      <p className="mt-4 text-sm text-slate-500">See the README for the step-by-step guide.</p>
    </div>
  );
}
