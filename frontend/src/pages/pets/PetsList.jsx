import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, PawPrint, ChevronRight } from "lucide-react";
import toast from "react-hot-toast";
import api from "../../api/axios";
import Modal from "../../components/ui/Modal";
import Pagination from "../../components/ui/Pagination";
import PetForm from "../../components/pets/PetForm";
import { EmptyState } from "../../components/ui/Common";

export default function PetsList() {
  const [pets, setPets] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  async function load(pageNum = page) {
    setLoading(true);
    const { data } = await api.get("/pets", { params: { page: pageNum, limit: 9 } });
    setPets(data.data.pets);
    setMeta(data.meta);
    setLoading(false);
  }

  useEffect(() => {
    load(page);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  async function handleCreate(payload) {
    try {
      const { data } = await api.post("/pets", payload);
      toast.success(`${data.data.pet.name} was added to your pets.`);
      setModalOpen(false);
      if (page === 1) load(1);
      else setPage(1);
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not add pet.");
    }
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">My Pets</h1>
          <p className="text-sm text-slate-500">Every profile, record and reminder in one place.</p>
        </div>
        <button onClick={() => setModalOpen(true)} className="btn-primary">
          <Plus size={16} /> Add pet
        </button>
      </div>

      {loading ? (
        <p className="text-sm text-slate-500">Loading pets…</p>
      ) : pets.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={PawPrint}
            title="No pets yet"
            message="Add your first pet to start tracking medical records, vaccinations and appointments."
            action={
              <button onClick={() => setModalOpen(true)} className="btn-primary">
                <Plus size={16} /> Add your first pet
              </button>
            }
          />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {pets.map((pet) => (
              <Link
                key={pet.id}
                to={`/app/pets/${pet.id}`}
                className="card flex items-center justify-between p-5 transition hover:border-teal-300"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-amber-100 text-xl">
                    {pet.photoUrl ? (
                      <img src={pet.photoUrl} alt={pet.name} className="h-full w-full object-cover" />
                    ) : (
                      "🐾"
                    )}
                  </div>
                  <div>
                    <p className="font-display font-semibold text-slate-900">{pet.name}</p>
                    <p className="text-sm text-slate-500">
                      {pet.species}
                      {pet.breed ? ` · ${pet.breed}` : ""}
                    </p>
                  </div>
                </div>
                <ChevronRight size={18} className="text-slate-300" />
              </Link>
            ))}
          </div>
          <Pagination meta={meta} onPageChange={setPage} />
        </>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Add a new pet">
        <PetForm
          defaultValues={{ gender: "unknown" }}
          submitLabel="Add pet"
          onSubmit={handleCreate}
        />
      </Modal>
    </div>
  );
}
