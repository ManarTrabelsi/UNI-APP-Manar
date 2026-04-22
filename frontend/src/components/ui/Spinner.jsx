import React from 'react';

const Spinner = ({ size = 'md', text = 'Chargement...' }) => {
  const sizes = { sm: 'w-5 h-5', md: 'w-8 h-8', lg: 'w-12 h-12' };
  
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-20 animate-in fade-in duration-500">
      <div className={`
        ${sizes[size]} 
        border-[3px] border-slate-100 border-t-blue-600 
        rounded-full animate-spin
      `} />
      {text && (
        <p className="text-[11px] font-bold uppercase tracking-[2px] text-slate-400">
          {text}
        </p>
      )}
    </div>
  );
};

export default Spinner;