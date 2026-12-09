export const Header = () => {
    return (
        <>
            <div className="fixed top-0 left-0 w-full z-50">
  <div className="h-[55px] bg-[#fff] border-b border-gray-100 px-[15px] mt-[10px] mx-[20px] rounded-xl shadow-md">
    <div className="h-full flex justify-between items-center">
      
 
      <div className="flex items-center gap-2.5 cursor-pointer select-none">
        <div className="w-8 h-8 rounded-lg bg-[#6C4CF1] flex items-center justify-center text-white shadow-sm">
          <svg
            className="w-5 h-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M16 7h.01" />
            <path d="M3.4 18H12a8 8 0 0 0 8-8V7a4 4 0 0 0-7.28-2.3L2 20" />
            <path d="m20 7 2 .5-2 .5" />
            <path d="M10 18v3" />
            <path d="M14 17.75V21" />
            <path d="M7 18a6 6 0 0 0 3.84-10.61" />
          </svg>
        </div>
        <h1 className="text-[22px] font-bold tracking-tight text-slate-900">
          Schedule<span className="text-[#6C4CF1]">Forge</span>
        </h1>
      </div>

 
      <div className="flex items-center gap-3">
        
 
        <div className="flex items-center gap-2.5 bg-[#F4F6FA] border border-gray-200/80 rounded-full p-1 pr-3.5">
          <span className="flex items-center gap-1.5 bg-emerald-100 text-emerald-700 text-xs font-semibold px-2.5 py-1 rounded-full">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            Active
          </span>
          <span className="text-xs font-mono font-semibold text-slate-700 tracking-wide">
            00:00:00
          </span>
        </div>

 
        <button
          type="button"
          title="Toggle Theme"
          className="w-9 h-9 rounded-full border border-gray-200 flex items-center justify-center text-slate-600 hover:bg-gray-50 transition cursor-pointer"
        >
          <svg
            className="w-4 h-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
          </svg>
        </button>

     
        <button
          type="button"
          title="Notifications"
          className="relative w-9 h-9 rounded-full border border-gray-200 flex items-center justify-center text-slate-600 hover:bg-gray-50 transition cursor-pointer"
        >
          <svg
            className="w-4 h-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
            <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
          </svg>
          <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center">
            3
          </span>
        </button>

     
        <div className="flex items-center gap-2.5 border border-gray-200 rounded-full p-1 pr-3.5 hover:bg-gray-50 transition cursor-pointer">
          <div className="w-7 h-7 rounded-full bg-[#6C4CF1]/15 text-[#6C4CF1] text-xs font-bold flex items-center justify-center">
            AM
          </div>
          <span className="text-sm font-medium text-slate-800">
            Alex Mercer
          </span>
        </div>

      </div>
    </div>
  </div>
</div>
        </>
    )
}