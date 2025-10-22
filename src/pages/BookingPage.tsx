import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, useParams } from 'react-router-dom';
import { useParking } from '../contexts/ParkingContext';
import { 
  ArrowLeft, 
  Car, 
  Check,
  MapPin,
  Star,
  Shield,
  Zap
} from 'lucide-react';

const BookingPage: React.FC = () => {
  const navigate = useNavigate();
  const { parkingId } = useParams();
  const { parkingSpots } = useParking();
  const [currentStep, setCurrentStep] = useState(0);
  const [bookingData, setBookingData] = useState({
    startTime: '',
    endTime: '',
    vehicle: '',
    paymentMethod: '',
  });

  const spot = parkingSpots.find(s => s.id === parkingId);
  const steps = ['Select Time', 'Vehicle', 'Payment', 'Confirm'];

  useEffect(() => {
    if (!spot) {
      navigate('/home');
    }
  }, [spot, navigate]);

  if (!spot) return null;

  const calculateDuration = () => {
    if (!bookingData.startTime || !bookingData.endTime) return 0;
    const start = new Date(`2024-01-01 ${bookingData.startTime}`);
    const end = new Date(`2024-01-01 ${bookingData.endTime}`);
    return (end.getTime() - start.getTime()) / (1000 * 60 * 60);
  };

  const calculateTotal = () => {
    const duration = calculateDuration();
    return duration * spot.pricing.hourly;
  };

  const nextStep = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleBooking = () => {
    // Simulate booking process
    setTimeout(() => {
      navigate('/home', { 
        state: { 
          message: 'Booking confirmed! Check your email for details.' 
        }
      });
    }, 2000);
  };

  const StepIndicator = () => (
    <div className="flex justify-between px-8 py-6">
      {steps.map((step, index) => (
        <motion.div
          key={step}
          className={`flex flex-col items-center ${
            index <= currentStep ? 'text-white' : 'text-gray-500'
          }`}
          whileHover={{ scale: 1.1 }}
        >
          <motion.div
            className={`w-8 h-8 rounded-full mb-2 flex items-center justify-center ${
              index < currentStep 
                ? 'bg-green-500' 
                : index === currentStep 
                ? 'bg-blue-500' 
                : 'bg-gray-600'
            }`}
            animate={{
              scale: index === currentStep ? [1, 1.2, 1] : 1
            }}
            transition={{
              duration: 2,
              repeat: index === currentStep ? Infinity : 0
            }}
          >
            {index < currentStep ? (
              <Check className="w-4 h-4" />
            ) : (
              <span className="text-sm font-bold">{index + 1}</span>
            )}
          </motion.div>
          <span className="text-xs font-medium">{step}</span>
        </motion.div>
      ))}
    </div>
  );

  const TimeSelectionStep = () => (
    <motion.div
      className="space-y-6"
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -50 }}
    >
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-white mb-2">Select Parking Time</h2>
        <p className="text-gray-400">Choose your arrival and departure time</p>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Arrival Time
          </label>
          <input
            type="time"
            value={bookingData.startTime}
            onChange={(e) => setBookingData({...bookingData, startTime: e.target.value})}
            className="w-full glass-card border border-white/20 rounded-xl px-4 py-3 text-white bg-white/10 focus:outline-none focus:ring-2 focus:ring-blue-400/50"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Departure Time
          </label>
          <input
            type="time"
            value={bookingData.endTime}
            onChange={(e) => setBookingData({...bookingData, endTime: e.target.value})}
            className="w-full glass-card border border-white/20 rounded-xl px-4 py-3 text-white bg-white/10 focus:outline-none focus:ring-2 focus:ring-blue-400/50"
          />
        </div>
      </div>

      {/* Quick Time Suggestions */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: '1 Hour', duration: 1 },
          { label: '2 Hours', duration: 2 },
          { label: '4 Hours', duration: 4 },
        ].map(({ label, duration }) => (
          <motion.button
            key={label}
            className="glass-button py-3 rounded-xl text-sm"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => {
              const now = new Date();
              const start = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
              const endTime = new Date(now.getTime() + duration * 60 * 60 * 1000);
              const end = `${endTime.getHours().toString().padStart(2, '0')}:${endTime.getMinutes().toString().padStart(2, '0')}`;
              setBookingData({...bookingData, startTime: start, endTime: end});
            }}
          >
            {label}
          </motion.button>
        ))}
      </div>

      {/* Duration and Cost Preview */}
      {bookingData.startTime && bookingData.endTime && (
        <motion.div
          className="glass-card rounded-xl p-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex justify-between items-center">
            <div>
              <p className="text-sm text-gray-400">Duration</p>
              <p className="text-lg font-semibold text-white">{calculateDuration().toFixed(1)} hours</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-400">Estimated Cost</p>
              <p className="text-lg font-semibold text-green-400">KSH {calculateTotal().toFixed(0)}</p>
            </div>
          </div>
        </motion.div>
      )}
    </motion.div>
  );

  const VehicleSelectionStep = () => (
    <motion.div
      className="space-y-6"
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -50 }}
    >
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-white mb-2">Select Vehicle</h2>
        <p className="text-gray-400">Choose your vehicle for this booking</p>
      </div>

      <div className="space-y-3">
        {[
          { id: 'sedan', name: 'Toyota Corolla', plate: 'KCA 123A', type: 'Sedan' },
          { id: 'suv', name: 'Toyota Prado', plate: 'KCB 456B', type: 'SUV' },
          { id: 'matatu', name: 'Nissan Matatu', plate: 'KCC 789C', type: 'Matatu' },
        ].map((vehicle) => (
          <motion.button
            key={vehicle.id}
            className={`w-full glass-card rounded-xl p-4 text-left ${
              bookingData.vehicle === vehicle.id ? 'ring-2 ring-blue-400' : ''
            }`}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setBookingData({...bookingData, vehicle: vehicle.id})}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="glass-card rounded-full p-3">
                  <Car className="w-6 h-6 text-blue-400" />
                </div>
                <div>
                  <p className="font-semibold text-white">{vehicle.name}</p>
                  <p className="text-sm text-gray-400">{vehicle.plate} • {vehicle.type}</p>
                </div>
              </div>
              {bookingData.vehicle === vehicle.id && (
                <Check className="w-5 h-5 text-green-400" />
              )}
            </div>
          </motion.button>
        ))}
      </div>

      <motion.button
        className="w-full glass-button py-3 rounded-xl text-blue-400 border-2 border-dashed border-blue-400/50"
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
      >
        + Add New Vehicle
      </motion.button>
    </motion.div>
  );

  const PaymentStep = () => (
    <motion.div
      className="space-y-6"
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -50 }}
    >
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-white mb-2">Payment Method</h2>
        <p className="text-gray-400">Choose how you'd like to pay</p>
      </div>

      <div className="space-y-3">
        {[
          { id: 'mpesa', name: 'M-Pesa', icon: '📱', recommended: true },
          { id: 'airtel', name: 'Airtel Money', icon: '💰', recommended: false },
          { id: 'card', name: 'Debit/Credit Card', icon: '💳', recommended: false },
          { id: 'cash', name: 'Cash Payment', icon: '💵', recommended: false },
        ].map((method) => (
          <motion.button
            key={method.id}
            className={`w-full glass-card rounded-xl p-4 text-left ${
              bookingData.paymentMethod === method.id ? 'ring-2 ring-blue-400' : ''
            }`}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setBookingData({...bookingData, paymentMethod: method.id})}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <span className="text-2xl">{method.icon}</span>
                <div>
                  <p className="font-semibold text-white">{method.name}</p>
                  {method.recommended && (
                    <p className="text-xs text-green-400">Recommended</p>
                  )}
                </div>
              </div>
              {bookingData.paymentMethod === method.id && (
                <Check className="w-5 h-5 text-green-400" />
              )}
            </div>
          </motion.button>
        ))}
      </div>
    </motion.div>
  );

  const ConfirmationStep = () => (
    <motion.div
      className="space-y-6"
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -50 }}
    >
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-white mb-2">Confirm Booking</h2>
        <p className="text-gray-400">Review your parking reservation</p>
      </div>

      {/* Booking Summary */}
      <div className="glass-card rounded-xl p-6 space-y-4">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-lg font-semibold text-white">{spot.name}</h3>
            <div className="flex items-center text-gray-400 text-sm mt-1">
              <MapPin className="w-4 h-4 mr-1" />
              <span>{spot.location.address}</span>
            </div>
          </div>
          <div className="flex items-center">
            <Star className="w-4 h-4 text-yellow-400 fill-current mr-1" />
            <span className="text-white">{spot.rating}</span>
          </div>
        </div>

        <div className="border-t border-white/20 pt-4 space-y-3">
          <div className="flex justify-between">
            <span className="text-gray-400">Time</span>
            <span className="text-white">{bookingData.startTime} - {bookingData.endTime}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-400">Duration</span>
            <span className="text-white">{calculateDuration().toFixed(1)} hours</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-400">Rate</span>
            <span className="text-white">KSH {spot.pricing.hourly}/hour</span>
          </div>
          <div className="flex justify-between font-semibold">
            <span className="text-white">Total</span>
            <span className="text-green-400">KSH {calculateTotal().toFixed(0)}</span>
          </div>
        </div>
      </div>

      {/* Features */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { icon: Shield, label: 'Secure', color: 'text-green-400' },
          { icon: Zap, label: 'EV Ready', color: 'text-yellow-400' },
          { icon: Car, label: 'Covered', color: 'text-blue-400' },
        ].map(({ icon: Icon, label, color }) => (
          <div key={label} className="glass-card rounded-xl p-3 text-center">
            <Icon className={`w-5 h-5 ${color} mx-auto mb-1`} />
            <p className="text-xs text-gray-300">{label}</p>
          </div>
        ))}
      </div>
    </motion.div>
  );

  const renderStepContent = () => {
    switch (currentStep) {
      case 0: return <TimeSelectionStep />;
      case 1: return <VehicleSelectionStep />;
      case 2: return <PaymentStep />;
      case 3: return <ConfirmationStep />;
      default: return null;
    }
  };

  const canProceed = () => {
    switch (currentStep) {
      case 0: return bookingData.startTime && bookingData.endTime;
      case 1: return bookingData.vehicle;
      case 2: return bookingData.paymentMethod;
      case 3: return true;
      default: return false;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Header */}
      <motion.header
        className="flex items-center justify-between p-4"
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
      >
        <motion.button
          className="glass-card p-3 rounded-full"
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => navigate(-1)}
        >
          <ArrowLeft className="w-6 h-6 text-white" />
        </motion.button>

        <h1 className="text-xl font-semibold text-white">Book Parking</h1>
        
        <div className="w-12" /> {/* Spacer */}
      </motion.header>

      {/* Step Indicator */}
      <StepIndicator />

      {/* Content */}
      <div className="px-4 pb-24">
        <AnimatePresence mode="wait">
          <motion.div key={currentStep}>
            {renderStepContent()}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom Actions */}
      <motion.div
        className="fixed bottom-0 left-0 right-0 glass-card mx-4 mb-4 rounded-2xl p-4"
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.3 }}
      >
        <div className="flex space-x-3">
          {currentStep > 0 && (
            <motion.button
              className="glass-button px-6 py-3 rounded-xl"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={prevStep}
            >
              Back
            </motion.button>
          )}
          
          <motion.button
            className={`flex-1 py-3 rounded-xl font-semibold ${
              canProceed() 
                ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white' 
                : 'glass-button text-gray-400 cursor-not-allowed'
            }`}
            whileHover={canProceed() ? { scale: 1.02 } : {}}
            whileTap={canProceed() ? { scale: 0.98 } : {}}
            onClick={currentStep === steps.length - 1 ? handleBooking : nextStep}
            disabled={!canProceed()}
          >
            {currentStep === steps.length - 1 ? 'Confirm Booking' : 'Continue'}
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
};

export default BookingPage;
