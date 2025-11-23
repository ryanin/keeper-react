// Emergency SMS functionality for when internet fails
class SMSService {
  constructor() {
    this.emergencyContacts = [
      { name: 'National Emergency', number: '911', type: 'emergency' },
      { name: 'Philippine Red Cross', number: '143', type: 'emergency' },
      { name: 'NDRRMC Hotline', number: '9115061', type: 'emergency' },
      { name: 'Police', number: '117', type: 'emergency' },
      { name: 'BFP Fire', number: '160', type: 'emergency' }
    ]
    
    this.messageTemplates = {
      safe: "🚨 KEEPER ALERT: I AM SAFE. Location: {location}. Battery: {battery}%. Time: {time}",
      help: "🚨 KEEPER EMERGENCY: I NEED HELP! Location: {location}. Emergency: {emergencyType}. Battery: {battery}%. Time: {time}",
      generic: "🚨 KEEPER ALERT: {message}. Location: {location}. Battery: {battery}%. Time: {time}"
    }
  }

  // Main method to send emergency message
  async sendEmergencyMessage(type, userData, customMessage = '') {
    console.log(`Attempting to send ${type} message via SMS...`)
    
    const message = this.formatMessage(type, userData, customMessage)
    const primaryContact = this.emergencyContacts[0] // 911
    
    try {
      // Try to send via SMS URI (opens native messaging app)
      const success = await this.sendViaSMSURI(primaryContact.number, message)
      
      if (success) {
        console.log('SMS app opened successfully')
        this.logMessage('queued', type, userData)
        return true
      }
    } catch (error) {
      console.error('SMS failed:', error)
    }
    
    // Fallback: Show manual instructions
    this.showManualSMSInstructions(message)
    this.logMessage('manual_fallback', type, userData)
    return false
  }

  // Format message with user data
  formatMessage(type, userData, customMessage = '') {
    const template = this.messageTemplates[type] || this.messageTemplates.generic
    const location = userData.coordinates ? 
      `https://maps.google.com/?q=${userData.coordinates.lat},${userData.coordinates.lng}` : 
      'Location unknown'
    
    const batteryLevel = userData.batteryLevel || this.getBatteryLevel()
    const currentTime = new Date().toLocaleString()
    
    return template
      .replace('{location}', location)
      .replace('{battery}', batteryLevel)
      .replace('{time}', currentTime)
      .replace('{emergencyType}', userData.emergencyType || 'General')
      .replace('{message}', customMessage || `${type.toUpperCase()} alert`)
  }

  // Method 1: Use SMS URI scheme (opens native messaging app)
  sendViaSMSURI(phoneNumber, message) {
    return new Promise((resolve) => {
      try {
        // Create SMS URI
        const smsUri = `sms:${phoneNumber}?body=${encodeURIComponent(message)}`
        
        // Try to open messaging app
        window.location.href = smsUri
        
        // We can't know for sure if it worked, so assume success after delay
        setTimeout(() => resolve(true), 1000)
      } catch (error) {
        resolve(false)
      }
    })
  }

  // Method 2: Show manual SMS instructions as fallback
  showManualSMSInstructions(message) {
    const instruction = `
🚨 EMERGENCY SMS INSTRUCTIONS 🚨

1. OPEN your messaging app
2. COPY this message:
${message}
3. SEND to emergency numbers:
   • 911 (National Emergency)
   • 143 (Red Cross)
   • 117 (Police)

Message will be sent when signal returns.
    `
    
    alert(instruction)
    
    // Also copy to clipboard if possible
    this.copyToClipboard(message)
  }

  // Copy message to clipboard
  copyToClipboard(text) {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).then(() => {
        console.log('Message copied to clipboard')
      }).catch(() => {
        // Clipboard failed, but we already showed alert
      })
    }
  }

  // Get battery level if available
  getBatteryLevel() {
    if ('getBattery' in navigator) {
      navigator.getBattery().then(battery => {
        return Math.round(battery.level * 100)
      })
    }
    return 'unknown'
  }

  // Log message attempt for debugging
  logMessage(status, type, userData) {
    const logEntry = {
      timestamp: new Date().toISOString(),
      type,
      status,
      location: userData.coordinates,
      battery: this.getBatteryLevel()
    }
    
    // Store in localStorage for offline recovery
    const logs = JSON.parse(localStorage.getItem('keeper_sms_logs') || '[]')
    logs.push(logEntry)
    localStorage.setItem('keeper_sms_logs', JSON.stringify(logs.slice(-50))) // Keep last 50
  }

  // Get emergency contacts for display
  getEmergencyContacts() {
    return this.emergencyContacts
  }

  // Check if SMS is available on this device
  isSMSAvailable() {
    return 'sms' in navigator || this.canUseSMSURI()
  }

  canUseSMSURI() {
    try {
      // Test if SMS URI scheme is supported
      const testUri = 'sms:123?body=test'
      const a = document.createElement('a')
      a.href = testUri
      return a.protocol === 'sms:'
    } catch (error) {
      return false
    }
  }
}

export const smsService = new SMSService()