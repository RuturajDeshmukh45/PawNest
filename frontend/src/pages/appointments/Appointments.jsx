import { useEffect, useState } from "react";
import { format } from "date-fns";
import toast from "react-hot-toast";
import { CalendarClock } from "lucide-react";
import api from "../../api/axios";
import { useAuthStore } from "../../store/authStore";
import { StatusBadge, EmptyState } from "../../components/ui/Common";
import Pagination from "../../components/ui/Pagination";
import ConfirmDialog from "../../components/ui/ConfirmDialog";

const FILTERS = ["all", "pending", "confirmed", "completed", "cancelled"];

export default function Appointments() {
  const { user } = useAuthStore();
  const [appointments, setAppointments] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [confirmState, setConfirmState] = useState(null); // { id, status, title, message, danger }
  const [actionLoading, setActionLoading] = useState(false);

  async function load(pageNum = page, statusFilter = filter) {
    setLoading(true);
    const { data } = await api.get("/appointments", {
      params: {
        page: pageNum,
        limit: 8,
        status: statusFilter === "all" ? undefined : statusFilter,
      },
    });
    setAppointments(data.data.appointments);
    setMeta(data.meta);
    setLoading(false);
  }

  useEffect(() => {
    load(page, filter);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, filter]);

  function changeFilter(f) {
    setFilter(f);
    setPage(1);
  }

  async function updateStatus(id, status) {
    setActionLoading(true);
    try {
      await api.patch(`/appointments/${id}/status`, { status });
      toast.success(`Appointment marked as ${status}.`);
      setConfirmState(null);
      load(page, filter);
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not update appointment.");
    } finally {
      setActionLoading(false);
    }
  }

  function askConfirm(id, status, title, message, danger = false) {
    setConfirmState({ id, status, title, message, danger });
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold text-slate-900">Appointments</h1>
        <p className="text-sm text-slate-500">
          {user.role === "vet" ? "Manage requests from pet owners." : "Track and manage your bookings."}
        </p>
      </div>

      <div className="mb-5 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => changeFilter(f)}
            className={`rounded-full px-3.5 py-1.5 text-sm font-medium capitalize ${
              filter === f ? "bg-teal-600 text-white" : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-sm text-slate-500">Loading appointments…</p>
      ) : appointments.length === 0 ? (
        <div className="card">
          <EmptyState icon={CalendarClock} title="No appointments here" message="Nothing matches this filter yet." />
        </div>
      ) : (
        <>
          <div className="space-y-3">
            {appointments.map((a) => (
              <div key={a.id} className="card flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-medium text-slate-900">
                    {a.pet?.name}
                    {user.role === "owner" ? ` · Dr. ${a.vet?.name}` : ` · ${a.owner?.name}`}
                  </p>
                  <p className="text-sm text-slate-500">{format(new Date(a.scheduledAt), "PPP p")}</p>
                  {a.reason && <p className="mt-1 text-sm text-slate-500">"{a.reason}"</p>}
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge status={a.status} />
                  {user.role === "vet" && a.status === "pending" && (
                    <div className="flex gap-2">
                      <button
                        onClick={() =>
                          askConfirm(a.id, "confirmed", "Confirm this appointment?", `Confirm the visit for ${a.pet?.name} with ${a.owner?.name}?`)
                        }
                        className="btn-primary text-xs"
                      >
                        Confirm
                      </button>
                      <button
                        onClick={() =>
                          askConfirm(a.id, "cancelled", "Decline this request?", `${a.owner?.name} will be notified that this appointment was declined.`, true)
                        }
                        className="btn-secondary text-xs"
                      >
                        Decline
                      </button>
                    </div>
                  )}
                  {user.role === "vet" && a.status === "confirmed" && (
                    <button
                      onClick={() =>
                        askConfirm(a.id, "completed", "Mark as completed?", `Mark the visit for ${a.pet?.name} as completed?`)
                      }
                      className="btn-secondary text-xs"
                    >
                      Mark completed
                    </button>
                  )}
                  {user.role === "owner" && ["pending", "confirmed"].includes(a.status) && (
                    <button
                      onClick={() =>
                        askConfirm(a.id, "cancelled", "Cancel this appointment?", "This can't be undone — you'll need to book again if you change your mind.", true)
                      }
                      className="btn-danger text-xs"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
          <Pagination meta={meta} onPageChange={setPage} />
        </>
      )}

      <ConfirmDialog
        open={!!confirmState}
        title={confirmState?.title}
        message={confirmState?.message}
        confirmLabel="Yes, continue"
        danger={confirmState?.danger}
        loading={actionLoading}
        onCancel={() => setConfirmState(null)}
        onConfirm={() => updateStatus(confirmState.id, confirmState.status)}
      />
    </div>
  );
}
