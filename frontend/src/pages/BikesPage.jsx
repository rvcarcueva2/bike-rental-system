import {useState, useMemo, useEffect, useCallback} from "react";
import {Search} from "lucide-react";
import Header from "../components/Header.jsx";
import BikeTable from "../components/BikeTable.jsx";
import FilterSelect from "../components/FilterSelect.jsx";
import AddBikeDrawer from "../components/AddBikeDrawer.jsx";
import UpdateBikeDrawer from "../components/UpdateBikeDrawer.jsx";
import PageNotice from "../components/PageNotice.jsx";
import {bikesApi, categoriesApi} from "../utils/api.js";

const statusOptions = [
    {value: "ALL", label: "All", dot: "bg-slate-400"},
    {value: "AVAILABLE", label: "Available", dot: "bg-emerald-500"},
    {value: "RENTED", label: "Rented", dot: "bg-blue-500"},
    {value: "MAINTENANCE", label: "Maintenance", dot: "bg-amber-500"},
];

export default function BikesPage() {
    const [bikes, setBikes] = useState([]);
    const [categories, setCategories] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [loadError, setLoadError] = useState("");
    const [searchQuery, setSearchQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [categoryFilter, setCategoryFilter] = useState("ALL");
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);
    const [selectedBikeForEdit, setSelectedBikeForEdit] = useState(null);

    // Bikes come back newest first, so new records show at the top.
    const loadData = useCallback(
        () =>
            Promise.all([bikesApi.list(), categoriesApi.list()]).then(
                ([bikeList, categoryList]) => {
                    setBikes(bikeList);
                    setCategories(categoryList);
                    setLoadError("");
                }
            ),
        []
    );

    const refresh = useCallback(
        () =>
            loadData()
                .catch((err) => setLoadError(err.message))
                .finally(() => setIsLoading(false)),
        [loadData]
    );

    useEffect(() => {
        refresh();
    }, [refresh]);

    const handleRetry = () => {
        setIsLoading(true);
        refresh();
    };

    // The drawers wait for these; a rejected promise shows the server's errors in the form.
    const handleAddBike = async (newBikeData) => {
        const created = await bikesApi.create(newBikeData);
        refresh();
        return created;
    };

    const handleUpdateBike = async (updatedBike) => {
        const saved = await bikesApi.update(updatedBike.id, updatedBike);
        refresh();
        return saved;
    };

    const handleDeleteBike = async (bike) => {
        await bikesApi.remove(bike.id);
        refresh();
    };

    const categoryOptions = useMemo(
        () => [
            {value: "ALL", label: "All Categories"},
            ...categories.map((cat) => ({
                value: String(cat.id),
                label: cat.name,
            })),
        ],
        [categories]
    );

    const filteredBikes = useMemo(() => {
        const query = searchQuery.trim().toLowerCase();

        return bikes.filter((bike) => {
            const matchesStatus =
                statusFilter === "ALL" || bike.status === statusFilter;
            const matchesCategory =
                categoryFilter === "ALL" ||
                bike.categoryId === Number(categoryFilter);

            const formattedId = `bk-${String(bike.id).padStart(3, "0")}`;
            const matchesSearch =
                !query ||
                bike.name.toLowerCase().includes(query) ||
                bike.brand.toLowerCase().includes(query) ||
                bike.model.toLowerCase().includes(query) ||
                formattedId.includes(query);

            return matchesStatus && matchesCategory && matchesSearch;
        });
    }, [bikes, searchQuery, statusFilter, categoryFilter]);

    return (
        <div className="min-h-screen bg-[#fcfcfc]">
            <main className="min-h-screen pl-64">
                <Header title={"Bikes"}/>

                <div className="space-y-6 p-8">
                    <div className="flex justify-between">
                        <div>
                            <h2 className="text-2xl font-semibold tracking-tight">
                                My Bikes
                            </h2>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Browse available bikes, compare hourly and daily rates, and select a bike for rental.
                            </p>
                        </div>
                        <div>
                            <button
                                type="button"
                                onClick={() => setIsDrawerOpen(true)}
                                className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-500 px-4 py-2.5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-blue-600 cursor-pointer"
                            >
                                <svg
                                    width="16"
                                    height="16"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2.2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                >
                                    <path d="M12 5v14"/>
                                    <path d="M5 12h14"/>
                                </svg>
                                Add Bike
                            </button>
                        </div>
                    </div>


                    {/* Search & Filters */}
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        {/* Search */}
                        <div className="relative w-full sm:max-w-xs">
                            <Search
                                size={16}
                                className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-slate-400"
                            />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search bike, brand, or model..."
                                aria-label="Search bikes"
                                className="w-full rounded-xl border border-slate-200/80 bg-white py-2 pr-3.5 pl-9.5 text-sm text-slate-700 placeholder:text-slate-400 shadow-2xs transition-all duration-200 ease-out hover:border-slate-300 focus:border-blue-500/80 focus:ring-4 focus:ring-blue-500/10 focus:outline-none"
                            />
                        </div>

                        {/* Modern Animated Dropdowns */}
                        <div className="flex flex-wrap items-center gap-3">
                            <FilterSelect
                                prefix="Status"
                                value={statusFilter}
                                onChange={setStatusFilter}
                                options={statusOptions}
                                ariaLabel="Filter by status"
                            />

                            <FilterSelect
                                prefix="Category"
                                value={categoryFilter}
                                onChange={setCategoryFilter}
                                options={categoryOptions}
                                ariaLabel="Filter by category"
                            />
                        </div>
                    </div>

                    <PageNotice
                        isLoading={isLoading}
                        message={loadError}
                        onRetry={handleRetry}
                    />

                    {!isLoading && (
                        <BikeTable
                            bikes={filteredBikes}
                            categories={categories}
                            onEditBike={(bike) => setSelectedBikeForEdit(bike)}
                        />
                    )}
                    <AddBikeDrawer
                        isOpen={isDrawerOpen}
                        onClose={() => setIsDrawerOpen(false)}
                        onAddBike={handleAddBike}
                        categories={categories}
                    />
                    <UpdateBikeDrawer
                        isOpen={Boolean(selectedBikeForEdit)}
                        bike={selectedBikeForEdit}
                        onClose={() => setSelectedBikeForEdit(null)}
                        onUpdateBike={handleUpdateBike}
                        onDeleteBike={handleDeleteBike}
                        categories={categories}
                    />
                </div>
            </main>
        </div>
    );
}