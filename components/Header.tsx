import { Search, Bell } from 'lucide-react';

interface HeaderProps {
    dentistName: string;
}

const Header = ({ dentistName }: HeaderProps) => {
    return (
        <header className="h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-8 z-30">
            <div className="relative w-96">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input type="text" placeholder="Buscar no sistema..." className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border-none rounded-full text-sm outline-none dark:text-slate-200" />
            </div>
            <div className="flex items-center gap-4">
                <button className="p-2 rounded-full text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800"><Bell size={20} /></button>
                <div className="flex items-center gap-3 pl-4 border-l border-slate-100 dark:border-slate-800">
                    <div className="text-right hidden sm:block">
                        <p className="text-xs font-bold dark:text-white">{dentistName}</p>
                        <p className="text-[10px] text-slate-400">Dentista Responsável</p>
                    </div>
                    <img src={`https://ui-avatars.com/api/?name=${dentistName}&background=10b981&color=fff`} className="w-9 h-9 rounded-full border-2 border-emerald-500/20 shadow-sm" alt="Profile" />
                </div>
            </div>
        </header>
    );
};

export default Header;
