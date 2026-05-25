export default function LoadingSpinner({ message = "Carregando..." }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[300px] gap-4">
      <div className="w-10 h-10 border-2 border-zinc-700 border-t-amber-400 rounded-full animate-spin" />
      <p className="text-zinc-600 text-sm">{message}</p>
    </div>
  );
}
