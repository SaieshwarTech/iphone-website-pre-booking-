import React, { useState, useCallback, useEffect, useMemo } from 'react';

// --- Placeholder assets since utils.js is not available ---
const smallHeroVideo = "https://assets.mixkit.co/videos/preview/mixkit-black-and-white-shot-of-a-man-in-a-field-39171-small.mp4";
const heroVideo = "https://assets.mixkit.co/videos/preview/mixkit-man-in-a-field-of-flowers-39170-large.mp4";

// --- Configuration and Pricing Data ---
const CONFIG = {
    models: {
        'iPhone 18 Pro': { basePrice: 99900 },
        'iPhone 18 Pro Max': { basePrice: 109900 },
    },
    colors: {
        'Natural Titanium': '#8B8780',
        'Blue Titanium': '#2E3A4B',
        'White Titanium': '#F0F0F0',
        'Black Titanium': '#222222',
    },
    storages: {
        '256GB': { priceOffset: 0 },
        '512GB': { priceOffset: 20000 },
        '1TB': { priceOffset: 40000 },
    },
};

// --- Helper Components ---
const CheckmarkIcon = () => (
    <svg className="w-16 h-16 text-green-400 mx-auto mb-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" />
    </svg>
);

const PriceDisplay = ({ price }) => (
    <div className="mt-4 text-center">
        <p className="text-xl text-gray-400">Total Price</p>
        <p className="text-4xl font-bold text-white">
            {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0 }).format(price)}
        </p>
    </div>
);

const PhoneVisualizer = ({ model, color, storage, price }) => (
    <div className="bg-zinc p-8 rounded-3xl sticky top-28 transition-all duration-500 ease-in-out shadow-2xl">
        <div className="relative w-full aspect-[9/18] flex items-center justify-center bg-black rounded-2xl overflow-hidden">
            <div className="absolute w-[92%] h-[95%] rounded-lg transition-colors duration-500 ease-in-out" style={{ backgroundColor: CONFIG.colors[color] || '#1a1a1a' }}>
                <div className="absolute top-2 left-1/2 -translate-x-1/2 w-1/3 h-4 bg-black rounded-b-lg" />
            </div>
            <span className="relative text-white/50 text-2xl font-bold">iPhone</span>
        </div>
        <div className="mt-6 text-center">
            <h2 className="text-3xl font-bold mb-2 transition-all duration-300">{model}</h2>
            <p className="text-lg text-gray-300 mb-1 transition-all duration-300">Color: {color}</p>
            <p className="text-lg text-gray-300 transition-all duration-300">Storage: {storage}</p>
        </div>
        <PriceDisplay price={price} />
    </div>
);

const ProgressBar = ({ step }) => (
    <div className="w-full mb-8">
        <div className="flex justify-between items-center text-sm text-gray-400">
            <span className={`transition-colors ${step >= 1 ? 'text-white font-semibold' : ''}`}>Configuration</span>
            <span className={`transition-colors ${step >= 2 ? 'text-white font-semibold' : ''}`}>Details</span>
            <span className={`transition-colors ${step === 3 ? 'text-white font-semibold' : ''}`}>Confirmation</span>
        </div>
        <div className="w-full bg-gray-700 rounded-full h-1.5 mt-2">
            <div className="bg-blue-500 h-1.5 rounded-full transition-all duration-500 ease-out" style={{ width: `${((step - 1) / 2) * 100}%` }}></div>
        </div>
    </div>
);

// --- Main Booking Component ---
const Booking = () => {
    const [step, setStep] = useState(1);
    const [formData, setFormData] = useState({
        name: '', email: '', phone: '',
        model: 'iPhone 18 Pro', color: 'Natural Titanium', storage: '256GB',
    });
    const [statusMessage, setStatusMessage] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [bookingId, setBookingId] = useState(null);
    const [videoSrc, setVideoSrc] = useState(window.innerWidth < 760 ? smallHeroVideo : heroVideo);

    const totalPrice = useMemo(() => {
        const modelPrice = CONFIG.models[formData.model]?.basePrice || 0;
        const storageOffset = CONFIG.storages[formData.storage]?.priceOffset || 0;
        return modelPrice + storageOffset;
    }, [formData.model, formData.storage]);

    const handleVideoSrcSet = useCallback(() => {
        setVideoSrc(window.innerWidth < 760 ? smallHeroVideo : heroVideo);
    }, []);

    useEffect(() => {
        window.addEventListener('resize', handleVideoSrcSet);
        return () => window.removeEventListener('resize', handleVideoSrcSet);
    }, [handleVideoSrcSet]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSelectOption = (name, value) => {
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (step === 1) {
            setStep(2);
            return;
        }

        setIsSubmitting(true);
        setStatusMessage('');

        try {
            const response = await fetch('http://localhost/iphone_bookings/create-booking.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });
            const result = await response.json();
            if (!response.ok) throw new Error(result.message || 'An unknown error occurred.');

            setStatusMessage(`Thank you, ${formData.name}! Your pre-order is confirmed.`);
            setBookingId(result.bookingId || null);
            setStep(3);
        } catch (error) {
            console.error('Submission Error:', error);
            setStatusMessage(`Error: ${error.message}`);
        } finally {
            setIsSubmitting(false);
        }
    };

    const resetFlow = () => {
        setFormData({
            name: '', email: '', phone: '',
            model: 'iPhone 18 Pro', color: 'Natural Titanium', storage: '256GB',
        });
        setStatusMessage('');
        setBookingId(null);
        setStep(1);
    };

    return (
        <section className="w-full min-h-screen bg-black relative common-padding">
            <div className="absolute top-0 left-0 w-full h-full z-0">
                <video className="w-full h-full object-cover" autoPlay muted loop playsInline key={videoSrc}>
                    <source src={videoSrc} type="video/mp4" />
                </video>
                <div className="absolute top-0 left-0 w-full h-full bg-black/80" />
            </div>

            <div className="screen-max-width z-10 relative">
                {step === 3 ? (
                    <div className="flex items-center justify-center min-h-[80vh]">
                        <div className="text-center bg-zinc/90 backdrop-blur-sm p-10 rounded-3xl max-w-lg w-full shadow-2xl">
                            <CheckmarkIcon />
                            <h2 className="text-3xl font-bold text-green-400 mb-4">Pre-order Confirmed!</h2>
                            <p className="text-gray-200 mb-2">{statusMessage}</p>
                            {bookingId && <p className="text-gray-300 mb-6">Your Booking ID: <strong className="text-white font-mono">{bookingId}</strong></p>}
                            <button onClick={resetFlow} className="btn">Place Another Order</button>
                        </div>
                    </div>
                ) : (
                    <>
                        <h1 className="section-heading text-center mb-8">Pre-order iPhone 18 Pro</h1>
                        <div className="grid md:grid-cols-2 gap-16 items-start">
                            <PhoneVisualizer {...formData} price={totalPrice} />
                            <form onSubmit={handleSubmit}>
                                <ProgressBar step={step} />
                                <div className="relative overflow-hidden">
                                    {/* Step 1: Configuration */}
                                    <div className={`transition-transform duration-500 ease-in-out ${step === 1 ? 'translate-x-0' : '-translate-x-full'}`}>
                                        <div className="space-y-6 bg-zinc/90 backdrop-blur-sm p-6 rounded-2xl">
                                            <h3 className="font-semibold text-xl text-white">1. Configure Your iPhone</h3>
                                            <div>
                                                <label className="form-label">Model</label>
                                                <div className="flex flex-wrap gap-3 mt-2">
                                                    {Object.keys(CONFIG.models).map(m => (
                                                        <button type="button" key={m} onClick={() => handleSelectOption('model', m)} className={`option-btn flex-1 ${formData.model === m ? 'selected' : ''}`}>{m}</button>
                                                    ))}
                                                </div>
                                            </div>
                                            <div>
                                                <label className="form-label">Color</label>
                                                <div className="flex items-center gap-4 mt-2">
                                                    {Object.entries(CONFIG.colors).map(([name, code]) => (
                                                        <button type="button" key={name} onClick={() => handleSelectOption('color', name)} title={name} className={`w-10 h-10 rounded-full transition-transform duration-200 hover:scale-110 border-2 ${formData.color === name ? 'border-blue-500 scale-110' : 'border-gray-600'}`} style={{ backgroundColor: code }} />
                                                    ))}
                                                </div>
                                            </div>
                                            <div>
                                                <label className="form-label">Storage</label>
                                                <div className="flex flex-wrap gap-3 mt-2">
                                                    {Object.entries(CONFIG.storages).map(([name, { priceOffset }]) => (
                                                        <button type="button" key={name} onClick={() => handleSelectOption('storage', name)} className={`option-btn flex-1 ${formData.storage === name ? 'selected' : ''}`}>
                                                            {name} {priceOffset > 0 && <span className="text-xs text-gray-400">(+₹{priceOffset / 1000}K)</span>}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Step 2: Details */}
                                    <div className={`absolute top-0 w-full transition-transform duration-500 ease-in-out ${step === 2 ? 'translate-x-0' : 'translate-x-full'}`}>
                                        <div className="space-y-4 bg-zinc/90 backdrop-blur-sm p-6 rounded-2xl">
                                            <div className="flex justify-between items-center">
                                                <h3 className="font-semibold text-xl text-white">2. Your Details</h3>
                                                <button type="button" onClick={() => setStep(1)} className="text-sm text-blue-400 hover:underline">Edit Configuration</button>
                                            </div>
                                            <input type="text" name="name" value={formData.name} onChange={handleChange} placeholder="Full Name" required={step === 2} className="form-input" />
                                            <input type="email" name="email" value={formData.email} onChange={handleChange} placeholder="Email Address" required={step === 2} className="form-input" />
                                            <input type="tel" name="phone" value={formData.phone} onChange={handleChange} placeholder="Phone Number" required={step === 2} className="form-input" />
                                        </div>
                                    </div>
                                </div>

                                <button type="submit" disabled={isSubmitting} className="btn w-full text-lg mt-6 disabled:opacity-50">
                                    {isSubmitting ? 'Submitting...' : (step === 1 ? 'Next: Add Details' : 'Complete Pre-order')}
                                </button>

                                {statusMessage && <p className="text-center mt-4 text-red-500">{statusMessage}</p>}
                            </form>
                        </div>
                    </>
                )}
            </div>
        </section>
    );
};

export default Booking;

