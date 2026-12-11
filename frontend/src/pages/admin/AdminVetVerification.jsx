import { useEffect, useState } from "react";
import { ShieldCheck } from "lucide-react";
import toast from "react-hot-toast";
import api from "../../api/axios";
import { EmptyState } from "../../components/ui/Common";
import Pagination from "../../components/ui/Pagination";
import ConfirmDialog from "../../components/ui/ConfirmDialog";

export default function AdminVetVerification() {
  const [vets, setVets] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [confirmState, setConfirmState] = useState(null); // { id, status, vetName }
  const [actionLoading, setActionLoading] = useState(false);

  async function load(pageNum = page) {
    setLoading(true);
    try {
      const { data } = await api.get("/admin/vets/pending", { params: { page: pageNum, limit: 8 } });
      setVets(data.data.vets);
      setMeta(data.meta);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load pending verifications.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load(page);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  async function review(id, status) {
    setActionLoading(true);
    try {
      await api.patch(`/admin/vets/${id}/verify`, { status });
      toast.success(`Vet ${status}.`);
      setConfirmState(null);
      setVets((prev) => prev.filter((v) => v.id !== id));
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not update verification.");
    } finally {
      setActionLoading(false);
    }
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold text-slate-900">Veterinarian Verification</h1>
        <p className="text-sm text-slate-500">Approve credentials before a vet appears to pet owners.</p>
      </div>

      {loading ? (
        <p className="text-sm text-slate-500">Loading…</p>
      ) : error ? (
        <div className="card border-red-200 bg-red-50 p-5 text-sm text-red-700">
          {error}
          <p className="mt-1 text-red-600">
            Try logging out and back in — this usually means your session is out of date.
          </p>
        </div>
      ) : vets.length === 0 ? (
        <div className="card">
          <EmptyState icon={ShieldCheck} title="All caught up" message="No pending veterinarian verifications." />
        </div>
      ) : (
        <>
          <div className="space-y-4">
            {vets.map((v) => (
              <div key={v.id} className="card p-5">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div>
                    <p className="font-display font-semibold text-slate-900">Dr. {v.user?.name}</p>
                    <p className="text-sm text-slate-500">{v.user?.email} · {v.user?.phone}</p>
                    <p className="mt-1 text-sm text-slate-600">
                      {v.qualification || "—"} · License: {v.licenseNumber || "not provided"}
                    </p>
                    <p className="text-sm text-slate-500">{v.specialization} · {v.experienceYears} yrs experience</p>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => review(v.id, "approved")} className="btn-primary">
                      Approve
                    </button>
                    <button
                      onClick={() =>
                        setConfirmState({ id: v.id, status: "rejected", vetName: v.user?.name })
                      }
                      className="btn-danger"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <Pagination meta={meta} onPageChange={setPage} />
        </>
      )}

      <ConfirmDialog
        open={!!confirmState}
        title="Reject this veterinarian?"
        message={`Dr. ${confirmState?.vetName} will not appear to pet owners. They can be reviewed again later if resubmitted.`}
        confirmLabel="Reject"
        danger
        loading={actionLoading}
        onCancel={() => setConfirmState(null)}
        onConfirm={() => review(confirmState.id, confirmState.status)}
      />
    </div>
  );
}
