'use client';

export default function LoadingSpinner({ message = 'Initializing System' }: { message?: string }) {
  return (
    <div className="flex flex-col items-center justify-center p-12">
      <div className="w-12 h-12 border-4 border-border border-t-foreground rounded-full animate-spin mb-6"></div>
      <p className="text-[10px] font-black uppercase tracking-[0.3em] text-foreground animate-pulse">
        {message}
      </p>
    </div>
  );
}
