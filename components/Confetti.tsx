import React from 'react';

export const Confetti: React.FC = () => {
    // Generate 30 particles
    const particles = Array.from({ length: 30 });
    
    return (
        <div className="absolute inset-0 overflow-hidden pointer-events-none z-10">
            {particles.map((_, i) => (
                <div 
                    key={i}
                    className="absolute w-2 h-2 rounded-full animate-confetti opacity-0"
                    style={{
                        left: `${Math.random() * 100}%`,
                        top: '-10px',
                        backgroundColor: ['#EF4444', '#3B82F6', '#10B981', '#F59E0B', '#8B5CF6'][Math.floor(Math.random() * 5)],
                        animationDelay: `${Math.random() * 0.2}s`,
                        animationDuration: `${1 + Math.random()}s`
                    }}
                />
            ))}
        </div>
    );
};