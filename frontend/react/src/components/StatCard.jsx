
export default function StatCard({
                                     title,
                                     value,
                                     description,
                                     icon: Icon,
                                 }) {
    return (
        <div className="rounded-xl border border-slate-200/60 bg-white p-5 shadow-sm">
            <div className="flex items-center space-x-3">
                <Icon size={16} className="text-muted-foreground" />
                <p className="text-sm font-medium text-muted-foreground">
                    {title}
                </p>

            </div>

            <div className="mt-3">
                <h3 className="text-2xl font-semibold text-orange-500 tracking-tight">
                    {value}
                </h3>

                <p className="mt-1 text-xs text-gray-500">
                    {description}
                </p>
            </div>
        </div>
    );
}
