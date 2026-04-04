import React from 'react';

const Spinner = ({ size = 'md', text = 'Chargement...' }) => {
  const sizes = { sm: 'w-4 h-4', md: 'w-6 h-6', lg: 'w-10 h-10' };

  return (
    <div className="flex flex-col items-center justify-center gap-4 py-16">
      {/* Square spinner — on brand with no-radius design */}
      <div
        className={`${sizes[size]} border-2 animate-spin`}
        style={{
          borderColor: '#EDE9E4',
          borderTopColor: '#5B8DB8',
          borderRadius: 0,
        }}
      />
      {text && (
        <p className="text-[10px] uppercase tracking-[2px] text-issatso-muted">
          {text}
        </p>
      )}
    </div>
  );
};

export default Spinner;