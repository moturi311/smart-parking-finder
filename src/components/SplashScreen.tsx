import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Car, MapPin, Sparkles } from 'lucide-react';
import { useNotify } from './NotificationSystem';

const SplashScreen: React.FC = () => {
  const [progress, setProgress] = useState(0);
  const [showContent, setShowContent] = useState(false);
  const navigate = useNavigate();
  const notify = useNotify();

  useEffect(() => {
    // Animate progress bar
    const progressInterval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(progressInterval);
          setTimeout(() => {
            navigate('/home');
            // Show welcome notification for Kenya
            setTimeout(() => {
              notify.success(
                'Karibu! Welcome to Smart Parking',
                'Find premium parking spots across Nairobi with M-Pesa payments',
                { duration: 4000 }
              );
            }, 1000);
          }, 500);
          return 100;
        }
        return prev + 2;
      });
    }, 60);

    // Show content after initial delay
    setTimeout(() => setShowContent(true), 300);

    return () => clearInterval(progressInterval);
  }, [navigate, notify]);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        delayChildren: 0.3,
        staggerChildren: 0.2
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: "spring" as const,
        stiffness: 100
      }
    }
  };

  const floatingVariants = {
    animate: {
      y: [-10, 10, -10],
      transition: {
        duration: 4,
        repeat: Infinity,
        ease: "easeInOut" as const
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center relative overflow-hidden">
      {/* Animated Background Particles */}
      <div className="absolute inset-0">
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-2 h-2 bg-blue-400/30 rounded-full"
            initial={{
              x: Math.random() * window.innerWidth,
              y: Math.random() * window.innerHeight,
            }}
            animate={{
              x: Math.random() * window.innerWidth,
              y: Math.random() * window.innerHeight,
            }}
            transition={{
              duration: Math.random() * 10 + 10,
              repeat: Infinity,
              repeatType: "reverse",
            }}
          />
        ))}
      </div>

      {/* Main Content */}
      <motion.div
        className="text-center z-10 px-8"
        variants={containerVariants}
        initial="hidden"
        animate={showContent ? "visible" : "hidden"}
      >
        {/* Logo with 3D Effect */}
        <motion.div
          className="relative mb-8"
          variants={itemVariants}
          whileHover={{ scale: 1.05 }}
          style={{
            perspective: "1000px",
          }}
        >
          <motion.div
            className="glass-card rounded-3xl p-8 mx-auto w-32 h-32 flex items-center justify-center"
            variants={floatingVariants}
            animate="animate"
            style={{
              transformStyle: "preserve-3d",
            }}
            whileHover={{
              rotateY: 15,
              rotateX: 15,
            }}
          >
            <Car className="w-16 h-16 text-blue-400" />
          </motion.div>
          
          {/* Holographic Glow */}
          <motion.div
            className="absolute inset-0 rounded-3xl bg-gradient-to-r from-blue-400/20 to-purple-400/20 blur-xl"
            animate={{
              scale: [1, 1.2, 1],
              opacity: [0.5, 0.8, 0.5],
            }}
            transition={{
              duration: 3,
              repeat: Infinity,
            }}
          />
        </motion.div>

        {/* App Title */}
        <motion.h1
          className="text-5xl font-bold mb-4 gradient-text"
          variants={itemVariants}
        >
          Smart Parking
        </motion.h1>

        <motion.h2
          className="text-2xl font-light text-blue-200 mb-8"
          variants={itemVariants}
        >
          Nairobi
        </motion.h2>

        {/* Typing Animation Tagline */}
        <motion.div
          className="mb-12"
          variants={itemVariants}
        >
          <TypewriterText text="Pata parking rahisi Nairobi..." />
        </motion.div>

        {/* Feature Icons */}
        <motion.div
          className="flex justify-center space-x-8 mb-12"
          variants={itemVariants}
        >
          {[
            { icon: MapPin, label: "Nairobi CBD" },
            { icon: Car, label: "M-Pesa Ready" },
            { icon: Sparkles, label: "Secure" },
          ].map(({ icon: Icon, label }, index) => (
            <motion.div
              key={label}
              className="flex flex-col items-center"
              whileHover={{ scale: 1.1 }}
              animate={{
                y: [0, -10, 0],
              }}
              transition={{
                duration: 2,
                delay: index * 0.2,
                repeat: Infinity,
              }}
            >
              <div className="glass-card rounded-full p-4 mb-2">
                <Icon className="w-6 h-6 text-blue-300" />
              </div>
              <span className="text-sm text-gray-300">{label}</span>
            </motion.div>
          ))}
        </motion.div>

        {/* Progress Bar */}
        <motion.div
          className="w-64 mx-auto mb-8"
          variants={itemVariants}
        >
          <div className="glass-card rounded-full p-1">
            <motion.div
              className="h-2 bg-gradient-to-r from-blue-400 to-purple-400 rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
          <p className="text-sm text-gray-400 mt-2">{progress}% Loading...</p>
        </motion.div>

        {/* Get Started Button */}
        <motion.button
          className="glass-button px-8 py-3 rounded-full text-white font-semibold hover:glow transition-all duration-300"
          variants={itemVariants}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => navigate('/home')}
        >
          Get Started
        </motion.button>
      </motion.div>
    </div>
  );
};

// Typewriter Effect Component
const TypewriterText: React.FC<{ text: string }> = ({ text }) => {
  const [displayText, setDisplayText] = useState('');
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (currentIndex < text.length) {
      const timeout = setTimeout(() => {
        setDisplayText(prev => prev + text[currentIndex]);
        setCurrentIndex(prev => prev + 1);
      }, 100);
      return () => clearTimeout(timeout);
    }
  }, [currentIndex, text]);

  return (
    <p className="text-lg text-gray-300 font-light">
      {displayText}
      <motion.span
        className="inline-block w-0.5 h-6 bg-blue-400 ml-1"
        animate={{ opacity: [0, 1, 0] }}
        transition={{ duration: 1, repeat: Infinity }}
      />
    </p>
  );
};

export default SplashScreen;
