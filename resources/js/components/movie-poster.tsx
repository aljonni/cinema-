import { Film } from 'lucide-react';

const posterTones = [
    'from-rose-950 via-red-900 to-orange-500',
    'from-indigo-950 via-violet-900 to-fuchsia-500',
    'from-sky-950 via-blue-900 to-cyan-400',
    'from-amber-950 via-orange-800 to-rose-500',
    'from-emerald-950 via-teal-900 to-lime-400',
];

function posterIndex(title: string): number {
    return Array.from(title).reduce((total, character) => total + character.charCodeAt(0), 0) % posterTones.length;
}

export function MoviePoster({ title, className = '' }: { title: string; className?: string }) {
    return (
        <div
            role="img"
            aria-label={`${title} poster artwork`}
            className={`relative isolate flex aspect-[2/3] items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br ${posterTones[posterIndex(title)]} ${className}`}
        >
            <div className="absolute inset-2 -z-10 rounded-lg border border-white/20" />
            <div className="absolute -top-8 -right-8 -z-10 size-32 rounded-full bg-white/20 blur-3xl" />
            <div className="absolute -bottom-12 -left-8 -z-10 size-36 rounded-full bg-black/35 blur-2xl" />
            <div className="flex h-full flex-col items-center justify-between p-4 text-center text-white">
                <span className="text-[9px] font-semibold tracking-[0.3em] text-white/75 uppercase">Cinema Multiplex</span>
                <div className="flex flex-col items-center gap-3">
                    <Film className="size-10 text-white/80" strokeWidth={1.2} />
                    <span className="line-clamp-3 text-lg leading-tight font-black tracking-tight drop-shadow-lg">{title}</span>
                </div>
                <span className="text-[9px] tracking-[0.25em] text-white/70 uppercase">Now showing</span>
            </div>
        </div>
    );
}
