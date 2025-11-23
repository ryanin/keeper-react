import React, { useState, useEffect } from 'react';
import { useEmergency } from './contexts/EmergencyContext';
import SlideButton from './components/SlideButton';

// React Icons imports - CLEANED UP VERSION
import { 
  FaMap,
  FaMapMarkerAlt,
  FaCrosshairs,
  FaGlobeAmericas,
  FaSync,
  FaCheckCircle,
  FaTimesCircle,
  FaExclamationTriangle,
  FaDownload,
  FaBatteryHalf,
  FaWifi,
  FaSignal,
  FaSms,
  FaSatellite,        // For basic satellite
  FaSatelliteDish,    // ADD THIS for the dish version
  FaBroadcastTower,
  FaShieldAlt,
  FaBell,
  FaCloud
} from 'react-icons/fa';

import { 
  MdInstallMobile,
  MdLocationOn,
  MdEmergency,
  MdOfflineBolt
} from 'react-icons/md';

import { 
  WiEarthquake,
  WiHurricane,
  WiVolcano,
  WiTsunami
} from 'react-icons/wi';


function App() {
  const [currentAlert, setCurrentAlert] = useState(null);
  const [otherAlerts, setOtherAlerts] = useState([]);
  const [userLocation, setUserLocation] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [dataSource, setDataSource] = useState('demo');
  const [showMap, setShowMap] = useState(false);
  const [showInstallPrompt, setShowInstallPrompt] = useState(false);
  const [batteryLevel, setBatteryLevel] = useState('unknown');

  const { state: emergencyState, sendSafeStatus, sendHelpRequest } = useEmergency();

  // Get user location
  useEffect(() => {
    const getLocation = () => {
      return new Promise((resolve) => {
        if (!navigator.geolocation) {
          resolve({ lat: 14.5995, lng: 120.9842, accuracy: 50000, isFallback: true });
          return;
        }

        navigator.geolocation.getCurrentPosition(
          (position) => {
            resolve({
              lat: position.coords.latitude,
              lng: position.coords.longitude,
              accuracy: position.coords.accuracy,
              isFallback: false
            });
          },
          (error) => {
            resolve({ lat: 14.5995, lng: 120.9842, accuracy: 50000, isFallback: true });
          },
          { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
        );
      });
    };

    getLocation().then(setUserLocation);
  }, []);

  // Battery level
  useEffect(() => {
    const getBattery = async () => {
      if ('getBattery' in navigator) {
        try {
          const battery = await navigator.getBattery();
          setBatteryLevel(Math.round(battery.level * 100));
          battery.addEventListener('levelchange', () => {
            setBatteryLevel(Math.round(battery.level * 100));
          });
        } catch (error) {
          setBatteryLevel('unknown');
        }
      }
    };
    getBattery();
  }, []);

  // PWA Install prompt
  useEffect(() => {
    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      window.deferredPrompt = e;
      setShowInstallPrompt(true);
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
  }, []);

  // Load data
  useEffect(() => {
    loadDisasterData();
    const interval = setInterval(loadDisasterData, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  const loadDisasterData = async () => {
    setIsLoading(true);
    try {
      // Try real data first
      const disasterService = await import('./services/disasterService.js');
      const alerts = await disasterService.disasterService.getAllDisasters(userLocation);
      if (alerts.length > 0) {
        setCurrentAlert(alerts[0]);
        setOtherAlerts(alerts.slice(1));
        setDataSource('real');
      } else {
        useDemoData();
      }
    } catch (error) {
      useDemoData();
    } finally {
      setIsLoading(false);
      setLastUpdated(new Date());
    }
  };

  const useDemoData = () => {
    const demoAlerts = [
      {
        id: 'demo-1',
        type: 'earthquake',
        magnitude: '6.2 Magnitude',
        description: 'Strong shaking reported. Potential for damage and aftershocks.',
        location: 'Bogo, Cebu, Philippines',
        coordinates: [11.0500, 124.0167],
        timestamp: new Date(),
        source: 'PHIVOLCS',
        severity: 'critical'
      },
      {
        id: 'demo-2',
        type: 'typhoon',
        magnitude: 'Category 3 Typhoon',
        description: 'Heavy rainfall and strong winds expected. Flooding possible.',
        location: 'Eastern Visayas, Philippines',
        coordinates: [11.5000, 124.5000],
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
        source: 'PAGASA',
        severity: 'high'
      }
    ];
    setCurrentAlert(demoAlerts[0]);
    setOtherAlerts(demoAlerts.slice(1));
    setDataSource('demo');
  };

  const handleSafe = async () => {
    const userData = { coordinates: userLocation, batteryLevel, timestamp: new Date() };
    await sendSafeStatus(userData);
  };

  const handleHelp = async () => {
    const userData = { 
      coordinates: userLocation, 
      batteryLevel, 
      timestamp: new Date(),
      emergencyType: currentAlert?.type || 'General'
    };
    await sendHelpRequest(userData);
  };

  const handleInstall = async () => {
    if (window.deferredPrompt) {
      window.deferredPrompt.prompt();
      const { outcome } = await window.deferredPrompt.userChoice;
      if (outcome === 'accepted') setShowInstallPrompt(false);
      window.deferredPrompt = null;
    }
  };

  const handleRefresh = () => loadDisasterData();

  const formatTime = (date) => date ? date.toLocaleTimeString() : 'Never';

  const getStatusMessage = () => {
    switch (emergencyState.messageStatus) {
      case 'sending': return 'Sending emergency message...';
      case 'sent': return 'Message sent successfully!';
      case 'failed': return 'Message failed - using fallback';
      default: return null;
    }
  };

  return (
    <div style={{ 
      minHeight: '100vh', 
      background: 'linear-gradient(135deg, #E74C3C, #2C3E50)',
      padding: '20px',
      color: 'white',
      fontFamily: '-apple-system, BlinkMacSystemFont, sans-serif'
    }}>
      {/* PWA Install Prompt */}
      {showInstallPrompt && (
        <div style={{
          position: 'fixed', bottom: '20px', right: '20px', background: '#1e40af',
          color: 'white', padding: '16px', borderRadius: '12px', zIndex: 1000,
          maxWidth: '300px', boxShadow: '0 8px 25px rgba(0,0,0,0.15)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px' }}>
            <MdInstallMobile size={24} style={{ marginRight: '10px' }} />
            <p style={{ margin: 0, fontSize: '14px' }}>Install for better experience</p>
          </div>
          <div>
            <button onClick={handleInstall} style={{
              padding: '8px 16px', border: 'none', borderRadius: '6px', marginRight: '8px',
              background: 'white', color: '#1e40af', fontWeight: 600, display: 'flex', alignItems: 'center'
            }}>
              <FaDownload style={{ marginRight: '5px' }} /> Install
            </button>
            <button onClick={() => setShowInstallPrompt(false)} style={{
              padding: '8px 16px', border: '1px solid rgba(255,255,255,0.3)',
              borderRadius: '6px', background: 'transparent', color: 'white'
            }}>
              Later
            </button>
          </div>
        </div>
      )}

      {/* Offline Banner */}
      {!navigator.onLine && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, background: '#dc2626',
          color: 'white', padding: '12px 16px', textAlign: 'center', fontWeight: 600,
          zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <MdOfflineBolt style={{ marginRight: '8px' }} />
          Offline - Using cached data
        </div>
      )}

      {/* Header */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        marginBottom: '20px',
        paddingTop: !navigator.onLine ? '50px' : '0'
      }}>
        <h1 style={{ 
          color: 'white', 
          fontSize: '24px', 
          display: 'flex', 
          alignItems: 'center',
          margin: 0,
          textShadow: '0 1px 3px rgba(0,0,0,0.5)'
        }}>
          <FaExclamationTriangle 
            style={{ 
              marginRight: '10px', 
              filter: 'drop-shadow(0 0 3px rgba(255,255,255,0.8))',
              color: '#FF6B6B'
            }} 
          />
          KEEPER 
          <span style={{ 
            fontSize: '12px', 
            background: 'rgba(255,255,255,0.2)', 
            padding: '2px 6px', 
            borderRadius: '4px', 
            marginLeft: '8px',
            border: '1px solid rgba(255,255,255,0.3)'
          }}>
            OFFICIAL
          </span>
        </h1>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button 
            onClick={() => setShowMap(!showMap)}
            style={{ 
              background: 'rgba(255,255,255,0.2)', 
              border: 'none', 
              color: 'white', 
              padding: '8px 12px',
              borderRadius: '6px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center'
            }}
          >
            {showMap ? 
              <FaMap style={{ marginRight: '5px', filter: 'brightness(0) invert(1)' }} /> : 
              <FaCrosshairs style={{ marginRight: '5px', filter: 'brightness(0) invert(1)' }} />
            }
            {showMap ? 'List' : 'Map'}
          </button>
          <button 
            onClick={handleRefresh}
            disabled={isLoading}
            style={{ 
              background: 'rgba(255,255,255,0.2)', 
              border: 'none', 
              color: 'white', 
              padding: '8px 12px',
              borderRadius: '6px',
              cursor: isLoading ? 'not-allowed' : 'pointer',
              opacity: isLoading ? 0.6 : 1,
              display: 'flex',
              alignItems: 'center'
            }}
          >
            {isLoading ? 
              <FaSync style={{ animation: 'spin 1s linear infinite', filter: 'brightness(0) invert(1)' }} /> : 
              <FaSync style={{ filter: 'brightness(0) invert(1)' }} />
            }
          </button>
        </div>
      </div>

      {/* Status Indicators - High Contrast */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        background: 'rgba(255,255,255,0.15)',
        padding: '12px 15px',
        borderRadius: '10px',
        marginBottom: '15px',
        fontSize: '12px',
        flexWrap: 'wrap',
        gap: '12px',
        border: '1px solid rgba(255,255,255,0.1)'
      }}>
        <span style={{ 
          display: 'flex', 
          alignItems: 'center',
          background: navigator.onLine ? 'rgba(39, 174, 96, 0.3)' : 'rgba(231, 76, 60, 0.3)',
          padding: '6px 10px',
          borderRadius: '6px'
        }}>
          {navigator.onLine ? 
            <FaWifi style={{ marginRight: '6px', filter: 'brightness(0) invert(1)' }} /> : 
            <FaCloud style={{ marginRight: '6px', filter: 'brightness(0) invert(1)' }} />
          }
          <span style={{ fontWeight: 'bold' }}>{navigator.onLine ? 'ONLINE' : 'OFFLINE'}</span>
        </span>
        
        <span style={{ 
          display: 'flex', 
          alignItems: 'center',
          background: dataSource === 'real' ? 'rgba(52, 152, 219, 0.3)' : 'rgba(241, 196, 15, 0.3)',
          padding: '6px 10px',
          borderRadius: '6px'
        }}>
          <FaSatelliteDish style={{ marginRight: '6px', filter: 'brightness(0) invert(1)' }} />
          <span style={{ fontWeight: 'bold' }}>{dataSource === 'real' ? 'LIVE' : 'DEMO'}</span>
        </span>
        
        <span style={{ 
          display: 'flex', 
          alignItems: 'center',
          background: 'rgba(149, 165, 166, 0.3)',
          padding: '6px 10px',
          borderRadius: '6px'
        }}>
          <FaBatteryHalf style={{ marginRight: '6px', filter: 'brightness(0) invert(1)' }} />
          <span style={{ fontWeight: 'bold' }}>{batteryLevel === 'unknown' ? 'N/A' : `${batteryLevel}%`}</span>
        </span>
      </div>

      {/* Status Message */}
      {getStatusMessage() && (
        <div style={{
          background: emergencyState.messageStatus === 'sent' ? 'rgba(39, 174, 96, 0.3)' : 
                     emergencyState.messageStatus === 'failed' ? 'rgba(231, 76, 60, 0.3)' : 'rgba(52, 152, 219, 0.3)',
          border: `1px solid ${emergencyState.messageStatus === 'sent' ? '#27AE60' : 
                  emergencyState.messageStatus === 'failed' ? '#E74C3C' : '#3498DB'}`,
          padding: '12px', borderRadius: '8px', marginBottom: '15px', fontSize: '12px',
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          {emergencyState.messageStatus === 'sending' && <FaSync style={{ marginRight: '8px', animation: 'spin 1s linear infinite' }} />}
          {emergencyState.messageStatus === 'sent' && <FaCheckCircle style={{ marginRight: '8px', color: '#27AE60' }} />}
          {emergencyState.messageStatus === 'failed' && <FaTimesCircle style={{ marginRight: '8px', color: '#E74C3C' }} />}
          {getStatusMessage()}
        </div>
      )}

      {/* Data Source */}
      <div style={{
        background: dataSource === 'real' ? 'rgba(39, 174, 96, 0.3)' : 'rgba(241, 196, 15, 0.3)',
        border: `1px solid ${dataSource === 'real' ? '#27AE60' : '#F1C40F'}`,
        padding: '12px', borderRadius: '8px', marginBottom: '15px', fontSize: '12px',
        textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center'
      }}>
        {dataSource === 'real' ? <FaCheckCircle style={{ marginRight: '8px', color: '#27AE60' }} /> : <FaExclamationTriangle style={{ marginRight: '8px', color: '#F1C40F' }} />}
        <strong>{dataSource === 'real' ? 'LIVE DATA' : 'DEMO DATA'}</strong>
        {lastUpdated && (
          <div style={{ fontSize: '10px', opacity: 0.8, marginTop: '4px', width: '100%' }}>
            Updated: {formatTime(lastUpdated)}
          </div>
        )}
      </div>

      {/* Loading */}
      {isLoading && (
        <div style={{
          background: 'rgba(255,255,255,0.1)', padding: '30px 20px', borderRadius: '8px',
          textAlign: 'center', marginBottom: '15px'
        }}>
          <FaSync style={{ fontSize: '32px', marginBottom: '10px', animation: 'spin 1s linear infinite' }} />
          <div style={{ fontWeight: 'bold', marginBottom: '5px' }}>Loading Disaster Data</div>
          <div style={{ fontSize: '14px', opacity: 0.8 }}>Fetching real-time alerts</div>
        </div>
      )}

      {/* Current Alert */}
      {!isLoading && currentAlert && (
        <div style={{
          background: 'rgba(255,255,255,0.1)', padding: '15px', borderRadius: '8px', marginBottom: '15px'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
            <h3 style={{ margin: 0, color: '#E74C3C' }}>🚨 ACTIVE ALERT</h3>
            <span style={{ 
              background: '#E74C3C', color: 'white', padding: '4px 8px', 
              borderRadius: '4px', fontSize: '12px'
            }}>{currentAlert.severity.toUpperCase()}</span>
          </div>
          <div style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '5px' }}>
            {currentAlert.magnitude}
          </div>
          <div style={{ marginBottom: '5px' }}>📍 {currentAlert.location}</div>
          <div style={{ fontSize: '14px', opacity: 0.9 }}>{currentAlert.description}</div>
        </div>
      )}

      {/* No Alerts */}
      {!isLoading && !currentAlert && (
        <div style={{
          background: 'rgba(255,255,255,0.1)', padding: '40px 20px', borderRadius: '8px', textAlign: 'center'
        }}>
          <FaCheckCircle style={{ fontSize: '48px', marginBottom: '15px', color: '#27AE60' }} />
          <div style={{ fontWeight: 'bold', marginBottom: '8px', fontSize: '18px' }}>No Active Alerts</div>
          <div style={{ fontSize: '14px', opacity: 0.8 }}>No disasters detected in your area</div>
        </div>
      )}

      {/* Emergency Actions - Clear Icons */}
      <div style={{ margin: '25px 0' }}>
        <button 
          onClick={handleSafe}
          disabled={isLoading || (emergencyState && emergencyState.isSending)}
          style={{
            background: 'linear-gradient(135deg, #27AE60, #2ECC71)',
            color: 'white',
            border: '2px solid rgba(255,255,255,0.2)',
            padding: '18px 24px',
            borderRadius: '12px',
            fontSize: '16px',
            fontWeight: 'bold',
            width: '100%',
            marginBottom: '12px',
            cursor: (isLoading || (emergencyState && emergencyState.isSending)) ? 'not-allowed' : 'pointer',
            opacity: (isLoading || (emergencyState && emergencyState.isSending)) ? 0.6 : 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 15px rgba(39, 174, 96, 0.4)'
          }}
        >
          {(emergencyState && emergencyState.isSending) ? (
            <FaSync style={{ marginRight: '12px', animation: 'spin 1s linear infinite' }} />
          ) : (
            <FaShieldAlt style={{ marginRight: '12px', fontSize: '18px' }} />
          )}
          {(emergencyState && emergencyState.isSending) ? 'SENDING...' : 'I AM SAFE'}
        </button>

        {/* SLIDE BUTTON FOR HELP - REPLACED OLD BUTTON */}
        <SlideButton 
          onConfirm={handleHelp}
          disabled={isLoading || (emergencyState && emergencyState.isSending)}
          buttonText="SEND HELP REQUEST"
        />
      </div>

      {/* Additional Alerts */}
      {otherAlerts.length > 0 && (
        <div style={{
          background: 'rgba(255,255,255,0.1)', padding: '15px', borderRadius: '8px', marginBottom: '15px'
        }}>
          <h4 style={{ margin: '0 0 10px 0' }}>Other Alerts ({otherAlerts.length})</h4>
          {otherAlerts.map(alert => (
            <div key={alert.id} style={{
              padding: '10px', background: 'rgba(255,255,255,0.1)', borderRadius: '6px', marginBottom: '8px'
            }}>
              <div style={{ fontWeight: 'bold' }}>{alert.magnitude}</div>
              <div style={{ fontSize: '14px' }}>📍 {alert.location}</div>
            </div>
          ))}
        </div>
      )}

      {/* Instructions */}
      <div style={{
        background: 'rgba(255,255,255,0.1)', padding: '16px', borderRadius: '8px',
        marginTop: '20px', fontSize: '12px'
      }}>
        <div style={{ fontWeight: 'bold', marginBottom: '8px', display: 'flex', alignItems: 'center' }}>
          <FaSms style={{ marginRight: '8px' }} /> SMS EMERGENCY PROTOCOL
        </div>
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: '4px' }}>
          <FaCheckCircle size={12} style={{ marginRight: '6px', color: '#27AE60' }} />
          Messages auto-send via SMS when possible
        </div>
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: '4px' }}>
          <FaCheckCircle size={12} style={{ marginRight: '6px', color: '#27AE60' }} />
          Works without internet connection
        </div>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <FaCheckCircle size={12} style={{ marginRight: '6px', color: '#27AE60' }} />
          Fallback: Copy/paste to emergency contacts
        </div>
      </div>

      {/* Status Footer - All Flat Icons */}
      <div style={{ 
        background: 'rgba(0,0,0,0.3)',
        padding: '16px',
        borderRadius: '8px',
        marginTop: '20px',
        fontSize: '12px',
        color: 'white'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', marginBottom: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <FaMapMarkerAlt style={{ marginRight: '6px' }} />
            Location: {userLocation ? 'Active' : 'Unknown'}
          </div>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <FaSatellite style={{ marginRight: '6px' }} />
            Data: {dataSource === 'real' ? 'Live' : 'Demo'}
          </div>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <FaSignal style={{ marginRight: '6px' }} />
            Updated: {lastUpdated ? formatTime(lastUpdated) : 'Never'}
          </div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <FaSms style={{ marginRight: '6px' }} />
            SMS: {emergencyState?.isSending ? 'Sending...' : 'Ready'}
          </div>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <FaMapMarkerAlt style={{ marginRight: '6px' }} />
            Maps: {showMap ? 'Visible' : 'Hidden'}
          </div>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <FaExclamationTriangle style={{ marginRight: '6px' }} />
            Alerts: {[currentAlert, ...otherAlerts].filter(Boolean).length}
          </div>
        </div>
      </div>

      {/* CSS Animations */}
      <style>
        {`
          @keyframes spin {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }
          @keyframes slideDown {
            from { transform: translateY(-100%); }
            to { transform: translateY(0); }
          }
          @keyframes slideUp {
            from { transform: translateY(100px); opacity: 0; }
            to { transform: translateY(0); opacity: 1; }
          }
        `}
      </style>
    </div>
  );
}

export default App;