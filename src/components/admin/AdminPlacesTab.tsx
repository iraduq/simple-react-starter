import { useEffect, useMemo, useRef, useState, useCallback } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  MapPin,
  Upload,
  Image as ImageIcon,
} from "lucide-react";
import {
  Card,
  SectionHeader,
  Button,
  TableSkeleton,
  EmptyState,
  Modal,
  Field,
  inputCls,
  SearchBox,
  Pagination,
  usePaged,
} from "./ui";
import {
  get,
  post,
  patch,
  del,
  upload,
  list,
  errMsg,
  API_URL,
} from "../../lib/admin";
import { useToast } from "../Toast";
import { useAdminLiveSync } from "../../context/AdminLiveSyncContext";

interface PlaceImage {
  id: string;
  image_url?: string;
  url?: string;
}

interface PlaceItem {
  id: string | number;
  title?: string;
  name?: string;
  category?: string;
  desc?: string;
  description?: string;
  badge?: string | null;
  is_active?: boolean;
  thumb?: string;
  img?: string;
  image_url?: string;
  images?: PlaceImage[];
}

const EMPTY_FORM = {
  title: "",
  category: "atracție",
  desc: "",
  badge: "",
  is_active: true,
};

const CATEGORIES = [
  "plaja",
  "restaurant",
  "spa",
  "hotel",
  "atracție",
  "bar",
  "magazin",
];

export default function AdminPlacesTab() {
  useAdminLiveSync({
    topic: "places",
    onSync: () => void load(),
  });
  const { toast } = useToast();
  const [places, setPlaces] = useState<PlaceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<PlaceItem | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formErr, setFormErr] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [newImageFile, setNewImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const createFileInputRef = useRef<HTMLInputElement>(null);
  const [deleteTarget, setDeleteTarget] = useState<PlaceItem | null>(null);
  const [mediaPlace, setMediaPlace] = useState<PlaceItem | null>(null);
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");

  const filtered = useMemo(() => {
    const q = query.toLowerCase().trim();
    return places.filter((p) => {
      if (categoryFilter !== "all" && (p.category || "").toLowerCase() !== categoryFilter) return false;
      if (!q) return true;
      return [p.title, p.name, p.category, p.badge, p.desc, p.description]
        .filter(Boolean)
        .some((f) => String(f).toLowerCase().includes(q));
    });
  }, [places, query, categoryFilter]);

  const placeStats = useMemo(() => {
    const activeCount = places.filter((p) => p.is_active !== false).length;
    const withPhoto = places.filter((p) => Boolean(p.img || p.thumb || p.image_url || p.images?.length)).length;
    const cats = new Set(places.map((p) => (p.category || "").toLowerCase()).filter(Boolean));
    return { total: places.length, activeCount, withPhoto, categoriesCount: cats.size };
  }, [places]);

  const paged = usePaged(filtered, 10);

  const load = useCallback(async () => {
    try {
      const data = await get<unknown>("/places");
      setPlaces(list<PlaceItem>(data));
    } catch (e) {
      toast(errMsg(e), "error");
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);
      const data = await get<unknown>("/places").catch(() => null);
      if (!active) return;
      if (data) {
        setPlaces(list<PlaceItem>(data));
      }
      setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setNewImageFile(null);
    setImagePreview(null);
    setFormErr({});
    setFormOpen(true);
  };

  const openEdit = (p: PlaceItem) => {
    setEditing(p);
    setForm({
      title: p.title || p.name || "",
      category: p.category || "atracție",
      desc: p.desc || p.description || "",
      badge: p.badge || "",
      is_active: p.is_active !== false,
    });
    setNewImageFile(null);
    setImagePreview(null);
    setFormErr({});
    setFormOpen(true);
  };

  const submit = async () => {
    const errs: Record<string, string> = {};
    if (!form.title.trim()) errs.title = "Numele este obligatoriu.";
    if (!form.category.trim()) errs.category = "Categoria este obligatorie.";
    if (!form.desc.trim()) errs.desc = "Descrierea este obligatorie.";
    if (!editing && !newImageFile) {
      errs.image = "Poza pentru locație este obligatorie la adăugarea unei atracții.";
    }

    setFormErr(errs);
    if (Object.keys(errs).length) return;

    setSaving(true);
    try {
      const body: Record<string, unknown> = {
        title: form.title.trim(),
        category: form.category.trim(),
        desc: form.desc.trim(),
        badge: form.badge.trim() || null,
        is_active: form.is_active,
      };
      if (editing?.thumb && editing.thumb.length >= 5) {
        body.thumb = editing.thumb;
      }
      if (editing?.img && editing.img.length >= 5) {
        body.img = editing.img;
      }

      let targetId: string | number;

      if (editing) {
        targetId = editing.id;
        await patch(`/places/${editing.id}`, body);
        toast("Locație actualizată.", "success");
      } else {
        const created = await post<PlaceItem>("/places", body);
        targetId = created.id;
        toast("Locație adăugată cu succes.", "success");
      }

      // Dacă s-a selectat o poză nouă (obligatorie la adăugare sau opțională la editare)
      if (newImageFile) {
        const fd = new FormData();
        fd.append("file", newImageFile);
        await upload(`/places/${targetId}/images`, fd);
      }

      setFormOpen(false);
      setNewImageFile(null);
      setImagePreview(null);
      await load();
    } catch (e) {
      toast(errMsg(e), "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await del(`/places/${deleteTarget.id}`);
      toast("Locație ștearsă.", "success");
      setDeleteTarget(null);
      await load();
    } catch (e) {
      toast(errMsg(e), "error");
    }
  };

  return (
    <div className="w-full space-y-6">
        <SectionHeader
          eyebrow="Conținut și explorare"
          title="Locații și atracții locale"
          description="Administrează plajele, restaurantele, centrele spa și atracțiile recomandate oaspeților pe site și în ghidul digital."
          action={
            <button
              type="button"
              onClick={openCreate}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0d2c5c] px-5 py-2.5 text-[11.5px] font-extrabold text-white shadow-xs transition hover:bg-[#133b78] cursor-pointer"
            >
              <Plus size={14} /> Adaugă locație
            </button>
          }
        />

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: "Total locații", value: placeStats.total, hint: "Recomandări în catalog", bar: "bg-[#0d2c5c]", iconCls: "bg-slate-100 border-slate-200/70 text-[#0d2c5c]", valCls: "text-[#0d2c5c]" },
            { label: "Active pe site", value: placeStats.activeCount, hint: "Vizibile pentru oaspeți", bar: "bg-gradient-to-r from-emerald-500 to-teal-500", iconCls: "bg-emerald-50 border-emerald-200/80 text-emerald-700", valCls: "text-emerald-700" },
            { label: "Categorii", value: placeStats.categoriesCount, hint: "Plajă, bar, spa, atracții", bar: "bg-gradient-to-r from-blue-500 to-indigo-500", iconCls: "bg-indigo-50 border-indigo-200/80 text-indigo-700", valCls: "text-indigo-700" },
            { label: "Cu galerie foto", value: placeStats.withPhoto, hint: "Imagini încărcate", bar: "bg-gradient-to-r from-sky-500 to-cyan-500", iconCls: "bg-sky-50 border-sky-200/80 text-sky-700", valCls: "text-sky-700" },
          ].map((k) => (
            <Card key={k.label} className="relative overflow-hidden">
              <div className={`h-1 w-full ${k.bar}`} />
              <div className="p-4 sm:p-5 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <span className="block text-[10.5px] font-extrabold uppercase tracking-wider text-slate-400 truncate">
                    {k.label}
                  </span>
                  <p className={`!font-['Plus_Jakarta_Sans',sans-serif] mt-2 text-[28px] font-extrabold leading-none tabular-nums ${k.valCls}`}>
                    {k.value}
                  </p>
                  <span className="mt-1.5 block text-[11.5px] text-slate-500 truncate">{k.hint}</span>
                </div>
                <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${k.iconCls}`}>
                  <MapPin size={18} />
                </span>
              </div>
            </Card>
          ))}
        </div>

        <Card className="p-6 sm:p-7 space-y-5">
          <div className="flex flex-col gap-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <h3 className="!font-['Plus_Jakarta_Sans',sans-serif] text-[18px] font-extrabold text-slate-900">
                  Catalog locații și atracții
                </h3>
                <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 border border-indigo-200/80 text-[11px] font-extrabold text-indigo-700 tabular-nums">
                  {filtered.length}
                </span>
              </div>
              <div className="w-full sm:w-72">
                <SearchBox value={query} onChange={setQuery} placeholder="Caută locație, categorie, etichetă..." />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setCategoryFilter("all")}
                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-[12px] font-bold transition cursor-pointer ${
                  categoryFilter === "all" ? "bg-[#0d2c5c] text-white border-[#0d2c5c] shadow-xs" : "bg-white text-slate-600 border-slate-200/90 hover:bg-slate-50"
                }`}
              >
                Toate ({places.length})
              </button>
              {CATEGORIES.map((c) => {
                const active = categoryFilter === c;
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCategoryFilter(active ? "all" : c)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-[12px] font-bold capitalize transition cursor-pointer ${
                      active ? "bg-indigo-600 text-white border-indigo-600 shadow-xs" : "bg-white text-slate-600 border-slate-200/90 hover:bg-slate-50"
                    }`}
                  >
                    {c}
                  </button>
                );
              })}
            </div>
          </div>

          {loading ? (
            <TableSkeleton rows={5} />
          ) : filtered.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 p-8">
              <EmptyState
                title="Nicio locație găsită"
                hint="Adaugă atracții turistice din zonă sau schimbă filtrul selectat."
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[740px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200/80 text-[10.5px] font-extrabold uppercase tracking-wider text-slate-500">
                    <th className="py-3 pr-4">Nume și categorie</th>
                    <th className="px-4 py-3">Etichetă</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="py-3 pl-4 text-right">Acțiuni</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {paged.slice.map((p) => {
                    const thumbImg =
                      p.img ||
                      p.thumb ||
                      p.image_url ||
                      p.images?.[0]?.image_url ||
                      p.images?.[0]?.url;
                    return (
                      <tr key={p.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3.5 pr-4">
                          <div className="flex items-center gap-3.5">
                            {thumbImg ? (
                              <img
                                src={thumbImg.startsWith("http") ? thumbImg : `${API_URL}${thumbImg}`}
                                alt=""
                                className="h-12 w-12 rounded-xl object-cover border border-slate-200/80 shrink-0"
                              />
                            ) : (
                              <div className="h-12 w-12 rounded-xl bg-slate-100 border border-slate-200/70 flex items-center justify-center text-slate-400 shrink-0">
                                <ImageIcon size={18} />
                              </div>
                            )}
                            <div className="min-w-0">
                              <span className="!font-['Plus_Jakarta_Sans',sans-serif] block font-extrabold text-slate-900 truncate">
                                {p.title || p.name}
                              </span>
                              <span className="mt-1 inline-flex items-center rounded-full border border-sky-200/80 bg-sky-50 px-2.5 py-0.5 text-[10.5px] font-bold capitalize text-[#003580]">
                                {p.category}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          {p.badge ? (
                            <span className="inline-flex items-center rounded-full border border-indigo-200/80 bg-indigo-50 px-2.5 py-0.5 text-[11px] font-bold text-indigo-700">
                              {p.badge}
                            </span>
                          ) : (
                            <span className="text-slate-300">—</span>
                          )}
                        </td>
                        <td className="px-4 py-3.5">
                          {p.is_active === false ? (
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-500">
                              Inactivă
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/80 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Activă
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 pl-4">
                          <div className="flex justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEdit(p)}
                              className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200/80 bg-indigo-50/70 px-3 py-1.5 text-[11.5px] font-extrabold text-[#0d2c5c] hover:bg-indigo-100/70 transition cursor-pointer"
                            >
                              <Pencil size={12} /> Editează
                            </button>
                            <button
                              type="button"
                              onClick={() => setMediaPlace(p)}
                              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-[11.5px] font-bold text-slate-700 hover:bg-slate-50 transition cursor-pointer"
                            >
                              <Upload size={12} className="text-sky-600" /> Foto
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(p)}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-400 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 transition cursor-pointer"
                              title="Șterge"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              <div className="mt-4">
                <Pagination
                  page={paged.page}
                  pages={paged.pages}
                  total={paged.total}
                  perPage={paged.perPage}
                  onPage={paged.setPage}
                  onPerPageChange={paged.setPerPage}
                />
              </div>
            </div>
          )}
        </Card>

        <Modal
          open={formOpen}
          title={editing ? "Editare locație" : "Locație nouă"}
          onClose={() => setFormOpen(false)}
          width="max-w-xl"
        >
          <div className="space-y-4 bg-white">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Nume locație" error={formErr.title}>
                <input
                  className={inputCls}
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="ex: Plaja Mamaia Nord"
                />
              </Field>
              <Field label="Categorie" error={formErr.category}>
                <select
                  className={inputCls}
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value })
                  }
                >
                  <option value="">Selectează...</option>
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c.charAt(0).toUpperCase() + c.slice(1)}
                    </option>
                  ))}
                </select>
              </Field>
            </div>

            <Field label="Descriere" error={formErr.desc}>
              <textarea
                className={`${inputCls} min-h-[90px] resize-y`}
                value={form.desc}
                onChange={(e) => setForm({ ...form, desc: e.target.value })}
                placeholder="Descriere scurtă a atracției..."
              />
            </Field>

            <div className="grid grid-cols-2 gap-4">
              <Field label="Badge (etichetă)">
                <input
                  className={inputCls}
                  value={form.badge}
                  onChange={(e) => setForm({ ...form, badge: e.target.value })}
                  placeholder="Recomandat / Nou"
                />
              </Field>
              <Field label="Status">
                <label className="flex items-center gap-2.5 rounded-xl border border-slate-200/90 bg-slate-50/70 px-3.5 py-2.5 text-[13px] font-semibold text-[#0f2950] cursor-pointer hover:border-sky-300 transition-colors">
                  <input
                    type="checkbox"
                    checked={form.is_active}
                    onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                    className="h-4 w-4 rounded border-slate-300 accent-[#0284c7]"
                  />
                  Vizibilă pe site
                </label>
              </Field>
            </div>

            {/* Secțiune Poză Locație (Obligatorie la adăugare) */}
            <Field
              label={
                editing
                  ? "Poză principală (opțional, alege pentru a schimba poza)"
                  : "Poză locație (obligatorie) *"
              }
              error={formErr.image}
            >
              <div className="space-y-3">
                {imagePreview ? (
                  <div className="relative h-44 w-full rounded-2xl overflow-hidden border border-[#e1e8f0] bg-slate-50">
                    <img
                      src={imagePreview}
                      alt="Preview"
                      className="h-full w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setNewImageFile(null);
                        setImagePreview(null);
                      }}
                      className="absolute top-2 right-2 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-red-600 shadow-md hover:bg-white"
                      title="Șterge selecția"
                    >
                      <Trash2 size={14} />
                    </button>
                    <span className="absolute bottom-2 left-2 rounded-full bg-[#0d2c5c]/90 backdrop-blur-md px-2.5 py-1 text-[10px] font-bold text-white uppercase tracking-wider">
                      Poză selectată pentru încărcare
                    </span>
                  </div>
                ) : editing?.img || editing?.thumb ? (
                  <div className="relative h-44 w-full rounded-2xl overflow-hidden border border-[#e1e8f0] bg-slate-50 group">
                    <img
                      src={editing.img || editing.thumb}
                      alt="Imagine curentă"
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 bg-[#0d2c5c]/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        type="button"
                        onClick={() => createFileInputRef.current?.click()}
                        className="rounded-full bg-white px-4 py-2 text-xs font-bold text-[#0d2c5c] shadow hover:bg-slate-100"
                      >
                        Înlocuiește poza
                      </button>
                    </div>
                    <span className="absolute bottom-2 left-2 rounded-full bg-[#0f2950]/90 backdrop-blur-md px-3 py-1 text-[10px] font-bold text-white uppercase tracking-wider">
                      Poză principală curentă
                    </span>
                  </div>
                ) : (
                  <div
                    onClick={() => createFileInputRef.current?.click()}
                    className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-sky-200 bg-sky-50/40 p-6 text-center cursor-pointer transition-all hover:border-[#0284c7] hover:bg-sky-50/80"
                  >
                    <Upload size={24} className="text-[#0284c7] mb-2" />
                    <p className="text-xs font-bold text-[#0f2950] m-0">
                      Apasă aici pentru a alege poza locației {!editing && "*"}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5 m-0">
                      JPG, PNG sau WebP (max. 5MB)
                    </p>
                  </div>
                )}

                <input
                  ref={createFileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      if (file.size > 5 * 1024 * 1024) {
                        toast("Fișierul depășește limita de 5MB.", "error");
                        return;
                      }
                      setNewImageFile(file);
                      setImagePreview(URL.createObjectURL(file));
                      if (formErr.image) {
                        setFormErr((prev) => {
                          const n = { ...prev };
                          delete n.image;
                          return n;
                        });
                      }
                    }
                  }}
                />
              </div>
            </Field>

          </div>

          <div className="mt-6 flex justify-end gap-2 border-t border-[#eef2f7] pt-4 bg-white">
            <Button variant="ghost" onClick={() => setFormOpen(false)}>
              Renunță
            </Button>
            <Button disabled={saving} onClick={() => void submit()}>
              {saving ? "Se salvează…" : "Salvează locația"}
            </Button>
          </div>
        </Modal>

        <Modal
          open={!!deleteTarget}
          title="Șterge atracție"
          onClose={() => setDeleteTarget(null)}
        >
          <p className="text-sm text-[#2a3b52]">
            Sigur vrei să ștergi{" "}
            <strong className="text-[#0d2c5c]">
              {deleteTarget?.title || deleteTarget?.name}
            </strong>
            ? Această acțiune nu poate fi anulată.
          </p>
          <div className="mt-6 flex justify-end gap-2 border-t border-[#eef2f7] pt-4 bg-white">
            <Button variant="ghost" onClick={() => setDeleteTarget(null)}>
              Anulează
            </Button>
            <Button variant="danger" onClick={() => void handleDelete()}>
              Șterge definitiv
            </Button>
          </div>
        </Modal>

        {mediaPlace && (
          <PlaceMediaManager
            place={mediaPlace}
            onClose={() => setMediaPlace(null)}
            onChanged={load}
          />
        )}
      </div>
  );
}

function PlaceMediaManager({
  place,
  onClose,
  onChanged,
}: {
  place: PlaceItem;
  onClose: () => void;
  onChanged: () => void;
}) {
  const { toast } = useToast();
  const [currentPlace, setCurrentPlace] = useState<PlaceItem>(place);
  const [images, setImages] = useState<PlaceImage[]>(place.images || []);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      const data = await get<unknown>(`/places`).catch(() => null);
      if (!active) return;
      if (data) {
        const all = list<PlaceItem>(data);
        const updated = all.find((p) => String(p.id) === String(place.id));
        if (updated) {
          setCurrentPlace(updated);
          setImages(updated.images || []);
        }
      }
    })();
    return () => {
      active = false;
    };
  }, [place.id]);

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      const uploadPromises = Array.from(files).map((f) => {
        const fd = new FormData();
        fd.append("file", f);
        return upload(`/places/${place.id}/images`, fd);
      });

      await Promise.all(uploadPromises);
      toast("Imagini încărcate cu succes.", "success");

      const data = await get<unknown>(`/places`);
      const all = list<PlaceItem>(data);
      const updated = all.find((p) => String(p.id) === String(place.id));
      if (updated) {
        setCurrentPlace(updated);
        setImages(updated.images || []);
      }

      onChanged();
    } catch (e) {
      toast(errMsg(e), "error");
    } finally {
      setUploading(false);
    }
  };

  const deleteImage = async (imgId: string) => {
    try {
      await del(`/places/${place.id}/images/${imgId}`);
      toast("Imagine ștearsă din baza de date și bucket.", "success");

      const data = await get<unknown>(`/places`);
      const all = list<PlaceItem>(data);
      const updated = all.find((p) => String(p.id) === String(place.id));
      if (updated) {
        setCurrentPlace(updated);
        setImages(updated.images || []);
      }

      onChanged();
    } catch (e) {
      toast(errMsg(e), "error");
    }
  };

  const setPrimaryImage = async (imgId: string) => {
    try {
      await patch(`/places/${place.id}/images/${imgId}/primary`, {});
      toast("Imaginea principală a fost actualizată.", "success");

      const data = await get<unknown>(`/places`);
      const all = list<PlaceItem>(data);
      const updated = all.find((p) => String(p.id) === String(place.id));
      if (updated) {
        setCurrentPlace(updated);
        setImages(updated.images || []);
      }

      onChanged();
    } catch (e) {
      toast(errMsg(e), "error");
    }
  };

  return (
    <Modal
      open
      title={`Galerie foto: ${currentPlace.title || currentPlace.name}`}
      onClose={onClose}
      width="max-w-2xl"
    >
      <div className="p-6 space-y-6 bg-white">
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            void handleFiles(e.dataTransfer.files);
          }}
          onClick={() => fileRef.current?.click()}
          className={`cursor-pointer rounded-2xl border-2 border-dashed p-8 text-center transition-all ${
            dragOver
              ? "border-[#0d2c5c] bg-[#0d2c5c]/5"
              : "border-[#e1e8f0] hover:border-[#0d2c5c]/30 hover:bg-[#0d2c5c]/[0.02]"
          }`}
        >
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => void handleFiles(e.target.files)}
          />
          <Upload
            size={28}
            strokeWidth={1.5}
            className="mx-auto text-[#0d2c5c] mb-3"
          />
          <p className="text-[14px] font-semibold text-[#0d2c5c]">
            {uploading
              ? "Se încarcă…"
              : "Trage imagini aici sau click pentru a selecta (multiple)"}
          </p>
          <p className="mt-1 text-[12px] text-[#6b7c99]">
            JPG / PNG, maxim 5MB per fișier
          </p>
        </div>

        {images.length > 0 ? (
          <div>
            <span className="text-[10px] font-bold tracking-[0.18em] uppercase text-[#6b7c99] block mb-3">
              Imagini salvate ({images.length})
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {images.map((img) => {
                const imgUrl = img.image_url || img.url || "";
                const isPrimary =
                  currentPlace.thumb === imgUrl || currentPlace.img === imgUrl;

                return (
                  <div
                    key={img.id}
                    className={`group relative overflow-hidden rounded-xl border ${
                      isPrimary
                        ? "border-[#c69a3f] ring-2 ring-[#c69a3f]/40"
                        : "border-[#e1e8f0]"
                    } bg-[#0d2c5c]/5 h-28`}
                  >
                    <img
                      src={
                        imgUrl.startsWith("http")
                          ? imgUrl
                          : `${API_URL}${imgUrl}`
                      }
                      alt=""
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />

                    {isPrimary && (
                      <span className="absolute left-2 top-2 rounded bg-[#c69a3f] px-1.5 py-0.5 text-[9px] font-bold uppercase text-white shadow">
                        Principală
                      </span>
                    )}

                    {!isPrimary && (
                      <button
                        onClick={() => void setPrimaryImage(img.id)}
                        className="absolute left-2 top-2 flex h-7 items-center justify-center rounded bg-white/95 px-2.5 py-1 text-[10px] font-bold text-[#0d2c5c] shadow-md transition-all hover:bg-[#0d2c5c] hover:text-white opacity-90 group-hover:opacity-100"
                        title="Setează această imagine ca principală pe tot site-ul"
                      >
                        Alege ca principală
                      </button>
                    )}

                    <button
                      onClick={() => void deleteImage(img.id)}
                      className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-white text-red-600 shadow-md transition-all hover:scale-110 opacity-0 group-hover:opacity-100"
                      title="Șterge imaginea"
                    >
                      <Trash2 size={14} strokeWidth={2.5} />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <p className="text-center text-sm text-[#6b7c99] py-4">
            Nicio imagine încărcată încă.
          </p>
        )}

        <div className="flex justify-end pt-4 border-t border-[#0d2c5c]/5 bg-white">
          <button
            onClick={onClose}
            className="rounded-full bg-[#0d2c5c] px-6 py-2.5 text-[11px] font-bold uppercase text-white"
          >
            Închide
          </button>
        </div>
      </div>
    </Modal>
  );
}
