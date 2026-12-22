export const LoadingSpinner = ({ label = 'Loading...' }) => (
  <div className="flex flex-col items-center justify-center py-16 text-slate-500">
    <div className="h-9 w-9 animate-spin rounded-full border-4 border-brand-100 border-t-brand-600" />
    <p className="mt-3 text-sm font-medium">{label}</p>
  </div>
);

export const FullPageLoader = () => (
  <div className="flex min-h-screen items-center justify-center bg-slate-50">
    <LoadingSpinner label="Preparing MediCare..." />
  </div>
);
