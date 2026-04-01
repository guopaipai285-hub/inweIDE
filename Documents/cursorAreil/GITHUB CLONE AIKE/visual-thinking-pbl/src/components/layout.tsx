import { PencilRuler } from 'lucide-react';
import { cn } from '@/src/lib/utils';

export const TopBar = ({ title }: { title: string }) => {
  return (
    <header className="bg-background sticky top-0 z-50 flex justify-between items-center w-full px-6 py-4 border-b border-outline-variant/10 pencil-line">
      <div className="flex items-center gap-3">
        <PencilRuler className="text-primary w-8 h-8" />
        <h1 className="font-headline font-bold text-2xl tracking-tight text-primary sketchy-underline">{title}</h1>
      </div>
      <div className="w-10 h-10 rounded-full bg-surface-container-highest overflow-hidden border-2 border-primary/10 hand-drawn-border">
        <img 
          src="https://lh3.googleusercontent.com/aida-public/AB6AXuCnZQ5tlyH0b0RNTODOGHN3AB5-wrF8u3-QOw21jnIPjhUArOyWnlqUI1_ungFFj-yoWoFnJaCfd8oGGqISeeid01-YDH8dAQ3i9ZjvAK3k7jiqfpW9mqLxbS74eyobuK_IWH287o_uMbQvV4o-0i_URl5RREVDz1CQJ06FJGpFLmcHCWQUMzGGuKxh93aafDlQeVA4-51TDWD2ja-J4gcWe4c7Hy2ecGNL6h26xne5MFjtOf7WD-6B2mOd2JHE51no1UeLDZk5mIo" 
          alt="User" 
          className="w-full h-full object-cover"
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
        />
      </div>
    </header>
  );
};
