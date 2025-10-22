import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, useParams } from 'react-router-dom';
import { useParking } from '../contexts/ParkingContext';
import { bookingAPI, parkingAPI } from '../services/api';
import { useNotify } from '../components/NotificationSystem';
import { 
  ArrowLeft, 
  Car, 
  Check,
  MapPin,
  Star,
  Shield,
  Zap,
  Clock,
  CreditCard,
  QrCode,
  Phone,
  User,
  Mail,
  Loader2,
  AlertCircle,
  CheckCircle
} from 'lucide-react';

const BookingPage: React.FC = () => {
  const navigate = useNavigate();
  const { parkingId } = useParams();
  const { parkingSpots, refreshData } = useParking();
  const notify = useNotify();
  const [currentStep, setCurrentStep] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [bookingData, setBookingData] = useState({
    startTime: '',
    endTime: '',
    startDate: new Date().toISOString().split('T')[0],
    vehicle: {
      type: '',
      plateNumber: '',
      model: ''
    },
    customerInfo: {
      name: '',
      phone: '',
      email: ''
    },
    paymentMethod: '',
    phoneNumber: ''
  });

  const spot = parkingSpots.find(s => s.id === parkingId);
  const steps = ['Select Time', 'Customer Info', 'Vehicle', 'Payment', 'Confirm'];

  useEffect(() => {
    if (!spot) {
      navigate('/home');
    }
  }, [spot, navigate]);

  if (!spot) return null;

  const calculateDuration = () => {
    if (!bookingData.startTime || !bookingData.endTime) return 0;
    const start = new Date(`${bookingData.startDate} ${bookingData.startTime}`);
    const end = new Date(`${bookingData.startDate} ${bookingData.endTime}`);
    return Math.max(0, (end.getTime() - start.getTime()) / (1000 * 60 * 60));
  };

  const calculateTotal = () => {
    const duration = calculateDuration();
    return Math.ceil(duration * spot.pricing.hourly);
  };

  const formatDateTime = (date: string, time: string) => {
    return new Date(`${date} ${time}`).toISOString();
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

  const handleBooking = async () => {
    setIsLoading(true);
    try {
      const bookingPayload = {
        parkingSpotId: spot.id,
        customerInfo: bookingData.customerInfo,
        vehicle: {
          type: bookingData.vehicle.type,
          plateNumber: bookingData.vehicle.plateNumber.toUpperCase(),
          model: bookingData.vehicle.model
        },
        timeSlot: {
          startTime: formatDateTime(bookingData.startDate, bookingData.startTime),
          endTime: formatDateTime(bookingData.startDate, bookingData.endTime)
        },
        payment: {
          method: bookingData.paymentMethod,
          status: 'pending'
        }
      };

      const response = await bookingAPI.create(bookingPayload) as any;
      
      if (response && response.success) {
        // Refresh parking data to update availability
        await refreshData();
        
        notify.success(
          'Booking Confirmed! 🎉',
          `Your parking spot at ${spot.name} is reserved. QR Code: ${response.data.qrCode}`,
          { duration: 6000 }
        );

        // Navigate to booking confirmation or home
        navigate('/home', { 
          state: { 
            message: `Booking confirmed! QR Code: ${response.data.qrCode}`,
            bookingId: response.data._id
          }
        });
      }
    } catch (error: any) {
      console.error('Booking error:', error);
      notify.error(
        'Booking Failed',
        error.message || 'Unable to complete booking. Please try again.',
        { duration: 5000 }
      );
    } finally {
      setIsLoading(false);
    }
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
        <p className="text-gray-400">Choose your parking date and time</p>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            <Clock className="w-4 h-4 inline mr-2" />
            Parking Date
          </label>
          <input
            type="date"
            value={bookingData.startDate}
            min={new Date().toISOString().split('T')[0]}
            onChange={(e) => setBookingData({...bookingData, startDate: e.target.value})}
            className="w-full glass-card border border-white/20 rounded-xl px-4 py-3 text-white bg-white/10 focus:outline-none focus:ring-2 focus:ring-blue-400/50"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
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

  const CustomerInfoStep = () => (
    <motion.div
      className="space-y-6"
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -50 }}
    >
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-white mb-2">Customer Information</h2>
        <p className="text-gray-400">Please provide your contact details</p>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            <User className="w-4 h-4 inline mr-2" />
            Full Name
          </label>
          <input
            type="text"
            value={bookingData.customerInfo.name}
            onChange={(e) => setBookingData({
              ...bookingData, 
              customerInfo: { ...bookingData.customerInfo, name: e.target.value }
            })}
            className="w-full glass-card border border-white/20 rounded-xl px-4 py-3 text-white bg-white/10 focus:outline-none focus:ring-2 focus:ring-blue-400/50"
            placeholder="John Doe"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            <Phone className="w-4 h-4 inline mr-2" />
            Phone Number
          </label>
          <input
            type="tel"
            value={bookingData.customerInfo.phone}
            onChange={(e) => setBookingData({
              ...bookingData, 
              customerInfo: { ...bookingData.customerInfo, phone: e.target.value }
            })}
            className="w-full glass-card border border-white/20 rounded-xl px-4 py-3 text-white bg-white/10 focus:outline-none focus:ring-2 focus:ring-blue-400/50"
            placeholder="+254 700 123 456"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            <Mail className="w-4 h-4 inline mr-2" />
            Email Address
          </label>
          <input
            type="email"
            value={bookingData.customerInfo.email}
            onChange={(e) => setBookingData({
              ...bookingData, 
              customerInfo: { ...bookingData.customerInfo, email: e.target.value }
            })}
            className="w-full glass-card border border-white/20 rounded-xl px-4 py-3 text-white bg-white/10 focus:outline-none focus:ring-2 focus:ring-blue-400/50"
            placeholder="john@example.com"
          />
        </div>
      </div>

      <div className="glass-card rounded-xl p-4 bg-blue-500/10 border border-blue-400/20">
        <div className="flex items-start space-x-3">
          <AlertCircle className="w-5 h-5 text-blue-400 mt-0.5" />
          <div>
            <p className="text-sm text-blue-300 font-medium">Privacy Notice</p>
            <p className="text-xs text-blue-200 mt-1">
              Your information is secure and will only be used for booking confirmation and M-Pesa payment processing.
            </p>
          </div>
        </div>
      </div>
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

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Vehicle Type
          </label>
          <select
            value={bookingData.vehicle.type}
            onChange={(e) => setBookingData({
              ...bookingData, 
              vehicle: { ...bookingData.vehicle, type: e.target.value }
            })}
            className="w-full glass-card border border-white/20 rounded-xl px-4 py-3 text-white bg-white/10 focus:outline-none focus:ring-2 focus:ring-blue-400/50"
            required
          >
            <option value="" className="bg-gray-800">Select vehicle type</option>
            <option value="sedan" className="bg-gray-800">Sedan</option>
            <option value="suv" className="bg-gray-800">SUV</option>
            <option value="matatu" className="bg-gray-800">Matatu</option>
            <option value="motorcycle" className="bg-gray-800">Motorcycle</option>
            <option value="truck" className="bg-gray-800">Truck</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            License Plate Number
          </label>
          <input
            type="text"
            value={bookingData.vehicle.plateNumber}
            onChange={(e) => setBookingData({
              ...bookingData, 
              vehicle: { ...bookingData.vehicle, plateNumber: e.target.value.toUpperCase() }
            })}
            className="w-full glass-card border border-white/20 rounded-xl px-4 py-3 text-white bg-white/10 focus:outline-none focus:ring-2 focus:ring-blue-400/50"
            placeholder="KCA 123A"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Vehicle Model (Optional)
          </label>
          <input
            type="text"
            value={bookingData.vehicle.model}
            onChange={(e) => setBookingData({
              ...bookingData, 
              vehicle: { ...bookingData.vehicle, model: e.target.value }
            })}
            className="w-full glass-card border border-white/20 rounded-xl px-4 py-3 text-white bg-white/10 focus:outline-none focus:ring-2 focus:ring-blue-400/50"
            placeholder="Toyota Corolla"
          />
        </div>
      </div>

      <div className="glass-card rounded-xl p-4 bg-green-500/10 border border-green-400/20">
        <div className="flex items-start space-x-3">
          <CheckCircle className="w-5 h-5 text-green-400 mt-0.5" />
          <div>
            <p className="text-sm text-green-300 font-medium">Kenyan License Plates</p>
            <p className="text-xs text-green-200 mt-1">
              Format: KCA 123A, KCB 456B, etc. Your plate number will be verified at entry.
            </p>
          </div>
        </div>
      </div>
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
          { id: 'mpesa', name: 'M-Pesa', icon: '📱', recommended: true, description: 'Pay with M-Pesa mobile money' },
          { id: 'airtel', name: 'Airtel Money', icon: '💰', recommended: false, description: 'Pay with Airtel Money' },
          { id: 'card', name: 'Debit/Credit Card', icon: '💳', recommended: false, description: 'Pay with Visa/Mastercard' },
          { id: 'cash', name: 'Cash Payment', icon: '💵', recommended: false, description: 'Pay cash at location' },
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
                  <p className="text-xs text-gray-400">{method.description}</p>
                  {method.recommended && (
                    <p className="text-xs text-green-400 mt-1">✓ Recommended</p>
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

      {/* M-Pesa Phone Number Input */}
      {(bookingData.paymentMethod === 'mpesa' || bookingData.paymentMethod === 'airtel') && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="space-y-3"
        >
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              <Phone className="w-4 h-4 inline mr-2" />
              {bookingData.paymentMethod === 'mpesa' ? 'M-Pesa' : 'Airtel Money'} Phone Number
            </label>
            <input
              type="tel"
              value={bookingData.phoneNumber}
              onChange={(e) => setBookingData({...bookingData, phoneNumber: e.target.value})}
              className="w-full glass-card border border-white/20 rounded-xl px-4 py-3 text-white bg-white/10 focus:outline-none focus:ring-2 focus:ring-blue-400/50"
              placeholder="+254 700 123 456"
              required
            />
          </div>
          
          <div className="glass-card rounded-xl p-3 bg-green-500/10 border border-green-400/20">
            <p className="text-xs text-green-200">
              💡 You will receive an STK push notification to complete payment
            </p>
          </div>
        </motion.div>
      )}

      {/* Payment Summary */}
      <div className="glass-card rounded-xl p-4 bg-purple-500/10 border border-purple-400/20">
        <div className="flex justify-between items-center">
          <div>
            <p className="text-sm text-purple-300">Total Amount</p>
            <p className="text-2xl font-bold text-white">KSH {calculateTotal()}</p>
          </div>
          <CreditCard className="w-8 h-8 text-purple-400" />
        </div>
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
            <span className="text-gray-400">Date</span>
            <span className="text-white">{new Date(bookingData.startDate).toLocaleDateString()}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-400">Time</span>
            <span className="text-white">{bookingData.startTime} - {bookingData.endTime}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-400">Duration</span>
            <span className="text-white">{calculateDuration().toFixed(1)} hours</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-400">Customer</span>
            <span className="text-white">{bookingData.customerInfo.name}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-400">Vehicle</span>
            <span className="text-white">{bookingData.vehicle.plateNumber} ({bookingData.vehicle.type})</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-400">Payment</span>
            <span className="text-white">{bookingData.paymentMethod === 'mpesa' ? 'M-Pesa' : bookingData.paymentMethod === 'airtel' ? 'Airtel Money' : bookingData.paymentMethod}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-400">Rate</span>
            <span className="text-white">KSH {spot.pricing.hourly}/hour</span>
          </div>
          <div className="flex justify-between font-semibold text-lg border-t border-white/20 pt-3">
            <span className="text-white">Total</span>
            <span className="text-green-400">KSH {calculateTotal()}</span>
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
      case 1: return <CustomerInfoStep />;
      case 2: return <VehicleSelectionStep />;
      case 3: return <PaymentStep />;
      case 4: return <ConfirmationStep />;
      default: return null;
    }
  };

  const canProceed = () => {
    switch (currentStep) {
      case 0: return bookingData.startTime && bookingData.endTime && bookingData.startDate;
      case 1: return bookingData.customerInfo.name && bookingData.customerInfo.phone;
      case 2: return bookingData.vehicle.type && bookingData.vehicle.plateNumber;
      case 3: return bookingData.paymentMethod && 
                     (bookingData.paymentMethod === 'cash' || 
                      bookingData.paymentMethod === 'card' || 
                      bookingData.phoneNumber);
      case 4: return true;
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
            className={`flex-1 py-3 rounded-xl font-semibold flex items-center justify-center space-x-2 ${
              canProceed() && !isLoading
                ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white' 
                : 'glass-button text-gray-400 cursor-not-allowed'
            }`}
            whileHover={canProceed() && !isLoading ? { scale: 1.02 } : {}}
            whileTap={canProceed() && !isLoading ? { scale: 0.98 } : {}}
            onClick={currentStep === steps.length - 1 ? handleBooking : nextStep}
            disabled={!canProceed() || isLoading}
          >
            {isLoading && currentStep === steps.length - 1 && (
              <Loader2 className="w-5 h-5 animate-spin" />
            )}
            <span>
              {isLoading && currentStep === steps.length - 1 
                ? 'Creating Booking...' 
                : currentStep === steps.length - 1 
                ? 'Confirm Booking' 
                : 'Continue'
              }
            </span>
            {currentStep === steps.length - 1 && !isLoading && (
              <QrCode className="w-5 h-5" />
            )}
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
};

export default BookingPage;
