import React, { useState, useEffect } from 'react';
import { Lock, Delete, ShieldCheck } from 'lucide-react';

interface Props {
  mode: 'SETUP' | 'UNLOCK';
  onSuccess: (pin: string) => void;
  savedPin?: string;
}

export const PinLock: React.FC<Props> = ({ mode, onSuccess, savedPin }) => {
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [step, setStep] = useState<'ENTER' | 'CONFIRM'>('ENTER');
  const [error, setError] = useState('');

  const handlePress = (num: string) => {
    setError('');
    if (step === 'ENTER') {
      if (pin.length < 4) setPin(prev => prev + num);
    } else {
      if (confirmPin.length < 4) setConfirmPin(prev => prev + num);
    }
  };

  const handleDelete = () => {
    setError('');
    if (step === 'ENTER') {
      setPin(prev => prev.slice(0, -1));
    } else {
      setConfirmPin(prev => prev.slice(0, -1));
    }
  };

  useEffect(() => {
    if (mode === 'UNLOCK') {
        if (pin.length === 4) {
            if (pin === savedPin) {
                onSuccess(pin);
            } else {
                setError('Incorrect PIN');
                setTimeout(() => setPin(''), 500);
            }
        }
    } else {
        // SETUP
        if (step === 'ENTER' && pin.length === 4) {
            setTimeout(() => setStep('CONFIRM'), 300);
        } else if (step === 'CONFIRM' && confirmPin.length === 4) {
            if (pin === confirmPin) {
                onSuccess(pin);
            } else {
                setError('PINs do not match');
                setTimeout(() => {
                    setConfirmPin('');
                    setStep('ENTER');
                    setPin('');
                }, 1000);
            }
        }
    }
  }, [pin, confirmPin, step, mode, savedPin, onSuccess]);

  const activePin = step === 'ENTER' ? pin : confirmPin;
  const title = mode === 'UNLOCK' ? 'Welcome Back' : (step === 'ENTER' ? 'Create a PIN' : 'Confirm PIN');
  const subtitle = mode === 'UNLOCK' ? 'Enter your 4-digit PIN' : (step === 'ENTER' ? 'Secure your financial data' : 'Re-enter to confirm');

  return (
    <div className="fixed inset-0 z-[100] bg-gray-900 text-white flex flex-col items-center justify-center p-6">
        <div className="mb-8 flex flex-col items-center animate-fade-in-down">
            <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mb-4 text-green-400">
                {mode === 'UNLOCK' ? <Lock size={32}/> : <ShieldCheck size={32}/>}
            </div>
            <h2 className="text-2xl font-black mb-1">{title}</h2>
            <p className="text-gray-400 text-sm">{error || subtitle}</p>
        </div>

        <div className="flex gap-4 mb-12">
            {[0, 1, 2, 3].map(i => (
                <div key={i} className={`w-4 h-4 rounded-full border border-gray-500 transition-colors duration-200 ${activePin.length > i ? 'bg-green-500 border-green-500' : 'bg-transparent'}`} />
            ))}
        </div>

        <div className="grid grid-cols-3 gap-6 w-full max-w-xs">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
                <button 
                    key={num} 
                    onClick={() => handlePress(num.toString())}
                    className="h-16 w-16 rounded-full bg-gray-800 flex items-center justify-center text-2xl font-bold active:bg-gray-700 mx-auto transition-colors"
                >
                    {num}
                </button>
            ))}
            <div />
            <button 
                onClick={() => handlePress('0')}
                className="h-16 w-16 rounded-full bg-gray-800 flex items-center justify-center text-2xl font-bold active:bg-gray-700 mx-auto transition-colors"
            >
                0
            </button>
            <button 
                onClick={handleDelete}
                className="h-16 w-16 rounded-full flex items-center justify-center text-gray-400 active:text-white mx-auto"
            >
                <Delete size={24} />
            </button>
        </div>
    </div>
  );
};