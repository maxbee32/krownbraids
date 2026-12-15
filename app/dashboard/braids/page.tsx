
"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  MagnifyingGlassIcon,
  PlusIcon,
  CheckCircleIcon,
  XCircleIcon,
  XMarkIcon,
  PhotoIcon,
  ArrowPathIcon,
  ExclamationTriangleIcon,
  SparklesIcon,
  ChartBarIcon,
  UsersIcon,
  TagIcon,
  EyeIcon,
  PencilSquareIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";
import DashboardLayout from "../../components/DashboardLayout";

interface Braid {
  id: number;
  name: string;
  description: string;
  styleCategory: string;
  tags: string[];
  active: boolean;
  image: string;
  images: string[];
  generationCount: number;
  createdAt?: string;
}

const MAX_FILE_MB = 5;

const inputClass =
  "w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-[13px] text-slate-800 placeholder:text-slate-400 transition-colors focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100";

const labelClass =
  "mb-1.5 block text-[12px] font-semibold text-slate-600";

const emptyForm = {
  name: "",
  description: "",
  styleCategory: "",
  tags: "",
};

interface BraidResponse {
  active?: boolean | string | number;
  coverImage?: string;
  createdAt?: string;
  createdDate?: string;
  description?: string;
  generatedCount?: number | string;
  generationCount?: number | string;
  generation_count?: number | string;
  hairCollectionId?: number | string;
  id?: number | string;
  image?: string;
  imageUrl?: string;
  images?: string[];
  name?: string;
  styleCategory?: string;
  tags?: string[];
  totalGenerations?: number | string;
  usageCount?: number | string;
}

function getGenerationCount(item: BraidResponse): number {
  const value =
    item?.generationCount ??
    item?.generatedCount ??
    item?.totalGenerations ??
    item?.usageCount ??
    item?.generation_count ??
    0;

  const count = Number(value);

  return Number.isFinite(count) && count >= 0 ? count : 0;
}

function normalizeBraid(item: BraidResponse): Braid {
  const imageList = Array.isArray(item?.images)
    ? item.images
    : [];

  const image =
    item?.imageUrl ||
    item?.image ||
    item?.coverImage ||
    imageList[0] ||
    "";

  const images = imageList.length
    ? imageList
    : image
      ? [image]
      : [];

  return {
    id: Number(item?.id ?? item?.hairCollectionId ?? 0),
    name: item?.name || "",
    description: item?.description || "",
    styleCategory: item?.styleCategory || "",
    tags: Array.isArray(item?.tags)
      ? item.tags
      : [],
    active:
      item?.active === undefined
        ? true
        : item.active === true ||
          item.active === "true" ||
          item.active === 1,
    image,
    images,
    generationCount: getGenerationCount(item),
    createdAt: item?.createdAt || item?.createdDate || undefined,
  };
}

type BraidCollection = BraidResponse[] | {
  data?: BraidResponse[] | { content?: BraidResponse[] };
  content?: BraidResponse[];
  items?: BraidResponse[];
};

function extractList(payload: BraidCollection | null): BraidResponse[] {
  if (Array.isArray(payload)) return payload;
  const data = payload?.data;
  if (Array.isArray(data)) return data;
  return payload?.content ?? payload?.items ?? data?.content ?? [];
}

export default function BraidsPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const previewUrlRef = useRef<string | null>(null);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");

  const [braids, setBraids] = useState<Braid[]>([]);

  const [editing, setEditing] = useState<Braid | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Braid | null>(null);
  const [busy, setBusy] = useState(false);
  const mutationLock = useRef(false);
  const [showFormModal, setShowFormModal] = useState(false);
  const [formData, setFormData] = useState(emptyForm);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [alert, setAlert] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const statusFilters = ["All", "Active", "Inactive"];

  const showAlert = (type: "success" | "error", message: string) => {
    setAlert({ type, message });

    window.setTimeout(() => {
      setAlert((current) =>
        current?.message === message ? null : current
      );
    }, 5000);
  };

  const releasePreview = () => {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }

    setPreviewUrl("");
    setSelectedFile(null);
  };

  const fetchBraids = useCallback(
    async (showLoader = true) => {
      try {
        const token = localStorage.getItem("adminToken");

        if (!token) {
          router.push("/");
          return;
        }

        if (showLoader) {
          setLoading(true);
        } else {
          setRefreshing(true);
        }

        const response = await fetch("/api/auth/ai-hair", {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          cache: "no-store",
        });

        const data = await response.json().catch(() => null);

        if (!response.ok) {
          showAlert(
            "error",
            data?.message || "Failed to load hair collections."
          );
          return;
        }

        const list = extractList(data);
        setBraids(list.map(normalizeBraid));
      } catch (error) {
        console.error("Fetch hair collections error:", error);
        showAlert("error", "Unable to load hair collections.");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [router]
  );

  useEffect(() => {
    const token = localStorage.getItem("adminToken");

    if (!token) {
      router.push("/");
      return;
    }

    const pending = window.setTimeout(fetchBraids, 0);
    return () => window.clearTimeout(pending);
  }, [router, fetchBraids]);

  const stats = useMemo(() => {
    const totalGenerations = braids.reduce(
      (sum, braid) => sum + braid.generationCount,
      0
    );

    return {
      total: braids.length,
      active: braids.filter((b) => b.active).length,
      inactive: braids.filter((b) => !b.active).length,
      totalGenerations,
    };
  }, [braids]);

  const filteredBraids = useMemo(() => {
    return braids.filter((braid) => {
      const search = searchTerm.toLowerCase();

      const matchesSearch =
        braid.name.toLowerCase().includes(search) ||
        braid.styleCategory.toLowerCase().includes(search) ||
        braid.tags.some((tag) =>
          tag.toLowerCase().includes(search)
        );

      const matchesStatus =
        filterStatus === "All" ||
        (filterStatus === "Active" && braid.active) ||
        (filterStatus === "Inactive" && !braid.active);

      return matchesSearch && matchesStatus;
    });
  }, [braids, searchTerm, filterStatus]);

  const popularityRanking = useMemo(() => {
    return [...braids]
      .filter((braid) => braid.generationCount > 0)
      .sort(
        (a, b) => b.generationCount - a.generationCount
      );
  }, [braids]);

  const openEditModal = (braid: Braid) => {
    releasePreview();
    setEditing(braid);
    setFormData({ name: braid.name, description: braid.description, styleCategory: braid.styleCategory, tags: braid.tags.join(", ") });
    setFormError(null);
    setShowFormModal(true);
  };

  const openAddModal = () => {
    setEditing(null);
    releasePreview();
    setFormData(emptyForm);
    setFormError(null);
    setShowFormModal(true);
  };

  const closeFormModal = () => {
    setEditing(null);
    releasePreview();
    setFormData(emptyForm);
    setFormError(null);
    setShowFormModal(false);
  };

  const handleFileSelected = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];

    e.target.value = "";

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setFormError("Please select a valid image.");
      return;
    }

    if (file.size > MAX_FILE_MB * 1024 * 1024) {
      setFormError(
        `Image must be smaller than ${MAX_FILE_MB}MB.`
      );
      return;
    }

    releasePreview();

    const url = URL.createObjectURL(file);

    previewUrlRef.current = url;
    setPreviewUrl(url);
    setSelectedFile(file);
    setFormError(null);
  };

  const updateField = (
    field: keyof typeof emptyForm,
    value: string
  ) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      setFormError("Please enter a hairstyle name.");
      return;
    }

    if (!formData.styleCategory.trim()) {
      setFormError("Please enter a hairstyle category.");
      return;
    }

    if (!editing && !selectedFile) {
      setFormError("Please select a hairstyle image.");
      return;
    }

    if (mutationLock.current) return;
    mutationLock.current = true;
    try {
      setIsSubmitting(true);
      setFormError(null);
      const token = localStorage.getItem("adminToken");
      if (!token) { router.push("/"); return; }
      const headers = { Authorization: `Bearer ${token}` };
      const details = JSON.stringify({
        name: formData.name.trim(),
        description: formData.description.trim(),
        styleCategory: formData.styleCategory.trim(),
        tags: formData.tags.split(",").map(tag => tag.trim()).filter(Boolean),
      });
      const base = "/api/auth/ai-hair";
      if (editing) {
        const response = await fetch(`${base}/${editing.id}`, {
          method: "PUT", headers: { ...headers, "Content-Type": "application/json" }, body: details,
        });
        if (!response.ok) {
          const data = await response.json().catch(() => null);
          setFormError(data?.message || "Unable to update hairstyle.");
          return;
        }
        if (selectedFile) {
          const image = new FormData();
          image.append("file", selectedFile);
          try {
            const result = await fetch(`${base}/${editing.id}/image`, { method: "POST", headers, body: image });
            if (!result.ok) throw new Error("Image replacement failed");
          } catch {
            setFormError("Details saved, but image replacement could not be confirmed. Refresh and check the image before retrying.");
            await fetchBraids(false);
            return;
          }
        }
      } else {
        if (!selectedFile) return;
        const form = new FormData();
        form.append("data", details);
        form.append("image", selectedFile);
        const response = await fetch(base, { method: "POST", headers, body: form });
        if (!response.ok) {
          const data = await response.json().catch(() => null);
          setFormError(data?.message || "Unable to create hairstyle.");
          return;
        }
      }
      closeFormModal();
      showAlert("success", editing ? "Hair collection updated." : "Hair collection created.");
      await fetchBraids(false);
    } catch {
      setFormError("Request could not be confirmed. Refresh before retrying.");
    } finally {
      mutationLock.current = false;
      setIsSubmitting(false);
    }
  };

  const manageCollection = async (braid: Braid, remove = false) => {
    if (mutationLock.current) return;
    mutationLock.current = true;
    setBusy(true);
    try {
      const token = localStorage.getItem("adminToken");
      if (!token) { router.push("/"); return; }
      const response = await fetch(`/api/auth/ai-hair/${braid.id}${remove ? "" : "/status"}`, {
        method: remove ? "DELETE" : "PATCH",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: remove ? undefined : JSON.stringify({ active: !braid.active }),
      });
      if (!response.ok) {
        const data = await response.json().catch(() => null);
        showAlert("error", data?.message || "Operation failed.");
        setDeleteTarget(null);
        return;
      }
      setDeleteTarget(null);
      showAlert("success", remove ? "Collection deleted." : braid.active ? "Collection deactivated." : "Collection activated.");
      await fetchBraids(false);
    } catch {
      setDeleteTarget(null);
      showAlert("error", "Operation could not be confirmed. Refresh before retrying.");
    } finally {
      mutationLock.current = false;
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout title="AI Hair Collections">
        <div className="flex min-h-[50vh] items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <div className="h-8 w-8 animate-spin rounded-full border-[3px] border-blue-100 border-t-blue-600" />
            <p className="text-[13px] font-medium text-slate-500">
              Loading hair collections...
            </p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout
      title="AI Hair Collections"
      description="Manage hairstyle collections and monitor how often customers generate each style."
      action={
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => fetchBraids(false)}
            disabled={refreshing || busy || isSubmitting}
            className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-[13px] font-semibold text-slate-600 shadow-sm transition-colors hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 disabled:opacity-60"
          >
            <ArrowPathIcon
              className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
            />
            Refresh
          </button>

          <button
            onClick={openAddModal}
            disabled={busy || isSubmitting}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-[13px] font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            <PlusIcon className="h-4 w-4" />
            Add Hairstyle
          </button>
        </div>
      }
    >
      <div className="space-y-6 bg-slate-50 p-4 sm:p-6 lg:p-8">

        {/* Alerts */}
        {alert && (
          <div
            className={`flex items-center gap-3 rounded-xl border p-4 shadow-sm ${
              alert.type === "success"
                ? "border-green-200 bg-green-50 text-green-800"
                : "border-red-200 bg-red-50 text-red-700"
            }`}
          >
            {alert.type === "success" ? (
              <CheckCircleIcon className="h-5 w-5 shrink-0" />
            ) : (
              <ExclamationTriangleIcon className="h-5 w-5 shrink-0" />
            )}

            <span className="text-[13px] font-medium">
              {alert.message}
            </span>

            <button
              onClick={() => setAlert(null)}
              className="ml-auto rounded-md p-1 opacity-60 hover:opacity-100"
            >
              <XMarkIcon className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Overview statistics */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Total Hairstyles
              </p>
              <div className="rounded-lg bg-blue-50 p-2">
                <PhotoIcon className="h-5 w-5 text-blue-600" />
              </div>
            </div>

            <p className="mt-3 text-2xl font-bold text-slate-900">
              {stats.total.toLocaleString()}
            </p>

            <p className="mt-1 text-[12px] text-slate-500">
              Registered collections
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Active Styles
              </p>
              <div className="rounded-lg bg-green-50 p-2">
                <CheckCircleIcon className="h-5 w-5 text-green-600" />
              </div>
            </div>

            <p className="mt-3 text-2xl font-bold text-green-700">
              {stats.active.toLocaleString()}
            </p>

            <p className="mt-1 text-[12px] text-slate-500">
              Available to customers
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Inactive Styles
              </p>
              <div className="rounded-lg bg-red-50 p-2">
                <XCircleIcon className="h-5 w-5 text-red-600" />
              </div>
            </div>

            <p className="mt-3 text-2xl font-bold text-red-600">
              {stats.inactive.toLocaleString()}
            </p>

            <p className="mt-1 text-[12px] text-slate-500">
              Currently unavailable
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Total Generations
              </p>
              <div className="rounded-lg bg-purple-50 p-2">
                <SparklesIcon className="h-5 w-5 text-purple-600" />
              </div>
            </div>

            <p className="mt-3 text-2xl font-bold text-purple-700">
              {stats.totalGenerations.toLocaleString()}
            </p>

            <p className="mt-1 text-[12px] text-slate-500">
              Across all hairstyles
            </p>
          </div>
        </div>

        {/* Generation breakdown */}
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <ChartBarIcon className="h-5 w-5 text-blue-600" />
                <h2 className="text-[15px] font-bold text-slate-900">
                  Hairstyle Generation Breakdown
                </h2>
              </div>
              <p className="mt-1 text-[12px] text-slate-500">
                Compare how frequently customers generate each hairstyle.
              </p>
            </div>

            <span className="w-fit rounded-lg bg-blue-50 px-3 py-1.5 text-[11px] font-semibold text-blue-700">
              {stats.totalGenerations.toLocaleString()} total generations
            </span>
          </div>

          <div className="space-y-5 p-5">
            {popularityRanking.length > 0 ? (
              popularityRanking.slice(0, 8).map((braid, index) => {
                const percentage =
                  stats.totalGenerations > 0
                    ? (braid.generationCount /
                        stats.totalGenerations) *
                      100
                    : 0;

                return (
                  <div key={braid.id}>
                    <div className="mb-2 flex items-center justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-[11px] font-bold text-slate-600">
                          {index + 1}
                        </span>

                        <div className="min-w-0">
                          <p className="truncate text-[13px] font-semibold text-slate-800">
                            {braid.name}
                          </p>
                          <p className="text-[11px] text-slate-400">
                            {braid.styleCategory || "Uncategorised"}
                          </p>
                        </div>
                      </div>

                      <div className="shrink-0 text-right">
                        <p className="text-[13px] font-bold text-slate-900">
                          {braid.generationCount.toLocaleString()}
                        </p>
                        <p className="text-[10px] text-slate-400">
                          {percentage.toFixed(1)}%
                        </p>
                      </div>
                    </div>

                    <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-blue-600 transition-all duration-500"
                        style={{
                          width: `${Math.min(percentage, 100)}%`,
                        }}
                      />
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="py-8 text-center">
                <ChartBarIcon className="mx-auto h-8 w-8 text-slate-300" />
                <p className="mt-2 text-[13px] font-semibold text-slate-700">
                  No generation data available
                </p>
                <p className="mt-1 text-[12px] text-slate-400">
                  Generation statistics will appear when the backend returns usage counts.
                </p>
              </div>
            )}
          </div>
        </section>

        {/* Search and filters */}
        <section className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full max-w-md">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

            <input
              type="text"
              placeholder="Search hairstyles, categories or tags..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-4 text-[13px] text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {statusFilters.map((status) => {
              const count =
                status === "All"
                  ? stats.total
                  : status === "Active"
                    ? stats.active
                    : stats.inactive;

              return (
                <button
                  key={status}
                  onClick={() => setFilterStatus(status)}
                  className={`rounded-lg px-4 py-2 text-[12px] font-semibold transition-colors ${
                    filterStatus === status
                      ? "bg-blue-600 text-white shadow-sm"
                      : "border border-slate-200 bg-white text-slate-600 hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
                  }`}
                >
                  {status}
                  <span className="ml-1.5 opacity-75">
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Collection heading */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-[16px] font-bold text-slate-900">
              All Hairstyles
            </h2>
            <p className="mt-1 text-[12px] text-slate-500">
              {filteredBraids.length} hairstyle
              {filteredBraids.length === 1 ? "" : "s"} displayed
            </p>
          </div>
        </div>

        {/* Hairstyle cards */}
        {filteredBraids.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {filteredBraids.map((braid) => {
              const percentage =
                stats.totalGenerations > 0
                  ? (braid.generationCount /
                      stats.totalGenerations) *
                    100
                  : 0;

              return (
                <article
                  key={braid.id}
                  className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-lg"
                >
                  {/* Image */}
                  <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
                    {braid.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={braid.image}
                        alt={braid.name}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <PhotoIcon className="h-12 w-12 text-slate-300" />
                      </div>
                    )}

                    <span
                      className={`absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-semibold shadow-sm ${
                        braid.active
                          ? "border-green-200 bg-green-50 text-green-700"
                          : "border-red-200 bg-red-50 text-red-700"
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          braid.active
                            ? "bg-green-500"
                            : "bg-red-500"
                        }`}
                      />
                      {braid.active ? "Active" : "Inactive"}
                    </span>

                    <div className="absolute bottom-3 left-3 flex items-center gap-1.5 rounded-lg bg-slate-950/70 px-3 py-2 text-white backdrop-blur-sm">
                      <SparklesIcon className="h-4 w-4" />
                      <span className="text-[11px] font-semibold">
                        {braid.generationCount.toLocaleString()} generations
                      </span>
                    </div>
                  </div>

                  {/* Details */}
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="truncate text-[15px] font-bold text-slate-900">
                          {braid.name}
                        </h3>
                        <p className="mt-1 text-[11px] font-medium text-blue-600">
                          {braid.styleCategory || "Uncategorised"}
                        </p>
                      </div>

                      <span className="shrink-0 rounded-md bg-slate-100 px-2 py-1 text-[10px] font-medium text-slate-600">
                        ID: {braid.id || "—"}
                      </span>
                    </div>

                    {braid.description && (
                      <p className="mt-3 line-clamp-2 text-[12px] leading-5 text-slate-500">
                        {braid.description}
                      </p>
                    )}

                    {/* Tags */}
                    {braid.tags.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {braid.tags.slice(0, 4).map((tag, index) => (
                          <span
                            key={`${tag}-${index}`}
                            className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-1 text-[10px] font-medium text-slate-600"
                          >
                            <TagIcon className="h-3 w-3" />
                            {tag}
                          </span>
                        ))}

                        {braid.tags.length > 4 && (
                          <span className="rounded-md bg-blue-50 px-2 py-1 text-[10px] font-semibold text-blue-700">
                            +{braid.tags.length - 4}
                          </span>
                        )}
                      </div>
                    )}

                    {/* Generation analytics */}
                    <div className="mt-5 rounded-xl border border-purple-100 bg-purple-50/60 p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="rounded-lg bg-white p-2">
                            <UsersIcon className="h-4 w-4 text-purple-600" />
                          </div>
                          <span className="text-[11px] font-semibold text-slate-600">
                            Hairstyle generations
                          </span>
                        </div>

                        <span className="text-[17px] font-bold text-purple-700">
                          {braid.generationCount.toLocaleString()}
                        </span>
                      </div>

                      <div className="mt-3 h-2 overflow-hidden rounded-full bg-purple-100">
                        <div
                          className="h-full rounded-full bg-purple-600 transition-all duration-500"
                          style={{
                            width: `${Math.min(percentage, 100)}%`,
                          }}
                        />
                      </div>

                      <div className="mt-2 flex justify-between text-[10px] text-slate-500">
                        <span>Share of all generations</span>
                        <span>{percentage.toFixed(1)}%</span>
                      </div>
                    </div>

                    <div className="mt-4 grid grid-cols-3 gap-2">
                      <button type="button" disabled={busy || isSubmitting || refreshing || !braid.id} onClick={() => openEditModal(braid)} className="flex items-center justify-center gap-1 rounded-lg border border-slate-200 px-2 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-50 disabled:opacity-50"><PencilSquareIcon className="h-4 w-4" /> Edit</button>
                      <button type="button" disabled={busy || isSubmitting || refreshing || !braid.id} onClick={() => manageCollection(braid)} className="rounded-lg border border-slate-200 px-2 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50">{braid.active ? "Deactivate" : "Activate"}</button>
                      <button type="button" disabled={busy || isSubmitting || refreshing || !braid.id} onClick={() => setDeleteTarget(braid)} className="flex items-center justify-center gap-1 rounded-lg border border-red-200 px-2 py-2 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"><TrashIcon className="h-4 w-4" /> Delete</button>
                    </div>
                    {/* Image count */}
                    <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
                      <div className="flex items-center gap-2 text-slate-500">
                        <PhotoIcon className="h-4 w-4" />
                        <span className="text-[11px] font-medium">
                          {braid.images.length || (braid.image ? 1 : 0)}{" "}
                          photo(s)
                        </span>
                      </div>

                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-400">
                        <EyeIcon className="h-3.5 w-3.5" />
                        Collection
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white px-4 py-16 text-center shadow-sm">
            <div className="mb-4 rounded-full bg-blue-50 p-4">
              <PhotoIcon className="h-8 w-8 text-blue-500" />
            </div>

            <p className="text-[15px] font-bold text-slate-800">
              {searchTerm || filterStatus !== "All"
                ? "No hairstyles found"
                : "No hairstyles yet"}
            </p>

            <p className="mt-1 max-w-sm text-[13px] text-slate-500">
              {searchTerm || filterStatus !== "All"
                ? "Try adjusting your search or status filters."
                : "Create your first hairstyle collection to get started."}
            </p>

            {!searchTerm && filterStatus === "All" && (
              <button
                onClick={openAddModal}
            disabled={busy || isSubmitting}
                className="mt-5 flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-[13px] font-semibold text-white transition-colors hover:bg-blue-700"
              >
                <PlusIcon className="h-4 w-4" />
                Add Hairstyle
              </button>
            )}
          </div>
        )}
      </div>

      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
          <div role="alertdialog" aria-modal="true" aria-labelledby="delete-title" className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <TrashIcon className="mb-3 h-8 w-8 text-red-600" />
            <h3 id="delete-title" className="text-lg font-bold text-slate-900">Delete hairstyle?</h3>
            <p className="mt-2 text-sm text-slate-600">Delete {deleteTarget.name} permanently? The backend will also attempt to delete its S3 cover image. This cannot be undone from the dashboard.</p>
            <div className="mt-6 flex justify-end gap-3">
              <button type="button" disabled={busy} onClick={() => setDeleteTarget(null)} className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold disabled:opacity-50">Cancel</button>
              <button type="button" disabled={busy} onClick={() => manageCollection(deleteTarget, true)} className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">{busy ? "Deleting..." : "Delete permanently"}</button>
            </div>
          </div>
        </div>
      )}
      {/* Add hairstyle modal */}
      {showFormModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
          <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">

            <div className="mb-6 flex items-center justify-between">
              <div>
                <h3 className="text-[18px] font-bold text-slate-900">
                  {editing ? "Edit Hair Collection" : "Add Hair Collection"}
                </h3>
                <p className="mt-1 text-[12px] text-slate-500">
                  {editing ? "Update details or replace the cover image." : "Add hairstyle details and its cover image."}
                </p>
              </div>

              <button
                type="button"
                onClick={closeFormModal}
                disabled={isSubmitting}
                className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
              >
                <XMarkIcon className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">

              {/* Name */}
              <div>
                <label className={labelClass}>
                  Hairstyle name *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) =>
                    updateField("name", e.target.value)
                  }
                  className={inputClass}
                  placeholder="e.g. Knotless Box Braids"
                  required
                />
              </div>

              {/* Description */}
              <div>
                <label className={labelClass}>
                  Description
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) =>
                    updateField("description", e.target.value)
                  }
                  rows={3}
                  className={inputClass}
                  placeholder="Describe this hairstyle..."
                />
              </div>

              {/* Category */}
              <div>
                <label className={labelClass}>
                  Style category *
                </label>
                <input
                  type="text"
                  value={formData.styleCategory}
                  onChange={(e) =>
                    updateField("styleCategory", e.target.value)
                  }
                  className={inputClass}
                  placeholder="e.g. Box Braids"
                  required
                />
              </div>

              {/* Tags */}
              <div>
                <label className={labelClass}>
                  Tags
                </label>
                <input
                  type="text"
                  value={formData.tags}
                  onChange={(e) =>
                    updateField("tags", e.target.value)
                  }
                  className={inputClass}
                  placeholder="protective, popular, trending"
                />
                <p className="mt-1.5 text-[11px] text-slate-400">
                  Separate tags with commas.
                </p>
              </div>

              {/* Image upload */}
              <div>
                <label className={labelClass}>
                  {editing ? "Replacement image (optional)" : "Hairstyle image *"}
                </label>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelected}
                  className="hidden"
                />

                {editing?.image && !previewUrl && (
                  <div className="mb-3 overflow-hidden rounded-xl border border-slate-200">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={editing.image} alt="Current cover" className="h-40 w-full object-cover" />
                    <p className="p-2 text-xs text-slate-500">Current cover — retained unless replaced</p>
                  </div>
                )}
                {previewUrl ? (
                  <div className="relative overflow-hidden rounded-xl border border-slate-200">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={previewUrl}
                      alt="Hairstyle preview"
                      className="h-56 w-full object-cover"
                    />

                    <button
                      type="button"
                      onClick={releasePreview}
                      className="absolute right-3 top-3 rounded-full bg-white p-2 text-red-600 shadow-md transition-colors hover:bg-red-50"
                      title="Remove image"
                    >
                      <XMarkIcon className="h-4 w-4" />
                    </button>

                    <div className="border-t border-slate-100 bg-white px-3 py-2">
                      <p className="truncate text-[11px] font-medium text-slate-600">
                        {selectedFile?.name}
                      </p>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex w-full flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-10 text-slate-500 transition-colors hover:border-blue-400 hover:bg-blue-50 hover:text-blue-700"
                  >
                    <PhotoIcon className="h-9 w-9" />
                    <span className="mt-2 text-[13px] font-semibold">
                      Choose hairstyle image
                    </span>
                    <span className="mt-1 text-[11px] text-slate-400">
                      JPG, PNG or WebP · Maximum {MAX_FILE_MB}MB
                    </span>
                  </button>
                )}
              </div>

              {/* Error */}
              {formError && (
                <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-[12px] font-medium text-red-700">
                  <ExclamationTriangleIcon className="h-4 w-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              {/* Buttons */}
              <div className="flex gap-3 border-t border-slate-100 pt-5">
                <button
                  type="button"
                  onClick={closeFormModal}
                  disabled={isSubmitting}
                  className="flex-1 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-[13px] font-semibold text-slate-600 transition-colors hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-[13px] font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSubmitting ? (
                    <>
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <PlusIcon className="h-4 w-4" />
                      {editing ? "Save Changes" : "Create Collection"}
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
