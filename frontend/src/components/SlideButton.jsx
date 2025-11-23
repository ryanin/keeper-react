import React, { useState, useRef, useEffect } from 'react';
import { FaExclamationTriangle, FaCheck } from 'react-icons/fa';

const SlideButton = ({ onConfirm, disabled, buttonText = "I NEED HELP" }) => {
  const [isSliding, setIsSliding] = useState(false);
  const [sliderPosition, setSliderPosition] = useState(0);
  const [isConfirmed, setIsConfirmed] = useState(false);
  const sliderRef = useRef(null);
  const containerRef = useRef(null);

  const handleMouseDown = (e) => {
    if (disabled || isConfirmed) return;
    setIsSliding(true);
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  };

  const handleTouchStart = (e) => {
    if (disabled || isConfirmed) return;
    setIsSliding(true);
    document.addEventListener('touchmove', handleTouchMove);
    document.addEventListener('touchend', handleTouchEnd);
  };

  const handleMouseMove = (e) => {
    if (!isSliding) return;
    updateSliderPosition(e.clientX);
  };

  const handleTouchMove = (e) => {
    if (!isSliding) return;
    updateSliderPosition(e.touches[0].clientX);
  };

  const updateSliderPosition = (clientX) => {
    if (!containerRef.current) return;
    
    const containerRect = containerRef.current.getBoundingClientRect();
    const relativeX = clientX - containerRect.left;
    const maxSlide = containerRect.width - 50; // 50px is slider width
    const newPosition = Math.max(0, Math.min(relativeX - 25, maxSlide));
    
    setSliderPosition(newPosition);

    // Check if slid enough to confirm (80% of the way)
    if (newPosition >= maxSlide * 0.8) {
      handleConfirm();
    }
  };

  const handleConfirm = () => {
    setIsConfirmed(true);
    setSliderPosition(containerRef.current ? containerRef.current.offsetWidth - 50 : 0);
    
    // Call the confirmation callback after a brief delay
    setTimeout(() => {
      onConfirm();
      // Reset after action
      setTimeout(() => {
        setIsConfirmed(false);
        setSliderPosition(0);
      }, 2000);
    }, 500);
  };

  const handleMouseUp = () => {
    if (!isSliding) return;
    setIsSliding(false);
    setSliderPosition(0); // Reset if not confirmed
    document.removeEventListener('mousemove', handleMouseMove);
    document.removeEventListener('mouseup', handleMouseUp);
  };

  const handleTouchEnd = () => {
    if (!isSliding) return;
    setIsSliding(false);
    setSliderPosition(0); // Reset if not confirmed
    document.removeEventListener('touchmove', handleTouchMove);
    document.removeEventListener('touchend', handleTouchEnd);
  };

  // Cleanup event listeners
  useEffect(() => {
    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      document.removeEventListener('touchmove', handleTouchMove);
      document.removeEventListener('touchend', handleTouchEnd);
    };
  }, []);

  const slidePercentage = (sliderPosition / (containerRef.current?.offsetWidth - 50 || 1)) * 100;

  return (
    <div style={{
      background: 'linear-gradient(135deg, #E74C3C, #C0392B)',
      borderRadius: '25px',
      padding: '4px',
      marginBottom: '12px',
      position: 'relative',
      overflow: 'hidden',
      border: '2px solid rgba(255,255,255,0.2)',
      boxShadow: '0 4px 15px rgba(231, 76, 60, 0.3)',
      opacity: disabled ? 0.6 : 1
    }}>
      <div
        ref={containerRef}
        style={{
          position: 'relative',
          height: '50px',
          borderRadius: '22px',
          background: 'rgba(0,0,0,0.2)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden'
        }}
      >
        {/* Background fill that shows progress */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            height: '100%',
            width: `${slidePercentage}%`,
            background: 'linear-gradient(135deg, #27AE60, #2ECC71)',
            transition: 'width 0.3s ease',
            borderRadius: '22px'
          }}
        />
        
        {/* Slider handle */}
        <div
          ref={sliderRef}
          onMouseDown={handleMouseDown}
          onTouchStart={handleTouchStart}
          style={{
            position: 'absolute',
            left: `${sliderPosition}px`,
            top: '4px',
            width: '42px',
            height: '42px',
            background: isConfirmed ? '#27AE60' : 'white',
            borderRadius: '21px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: disabled ? 'not-allowed' : 'grab',
            boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
            transition: isConfirmed ? 'all 0.3s ease' : 'none',
            zIndex: 10,
            userSelect: 'none'
          }}
        >
          {isConfirmed ? (
            <FaCheck style={{ color: 'white', fontSize: '18px' }} />
          ) : (
            <FaExclamationTriangle style={{ color: '#E74C3C', fontSize: '16px' }} />
          )}
        </div>

        {/* Instruction text */}
        <span
          style={{
            color: 'white',
            fontWeight: 'bold',
            fontSize: '16px',
            textShadow: '0 1px 2px rgba(0,0,0,0.5)',
            zIndex: 5,
            pointerEvents: 'none',
            userSelect: 'none'
          }}
        >
          {isConfirmed ? 'HELP REQUEST SENT!' : `SLIDE TO ${buttonText}`}
        </span>
      </div>
    </div>
  );
};

export default SlideButton;