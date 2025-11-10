import React, { useState } from 'react';
import { Lock, Unlock, Shield, Eye, EyeOff, Check, X, AlertTriangle } from 'lucide-react';
import { useParentalControls } from '../hooks/useParentalControls';

interface ParentalControlsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const ParentalControlsModal: React.FC<ParentalControlsModalProps> = ({ isOpen, onClose }) => {
  const parentalControls = useParentalControls();
  const [activeTab, setActiveTab] = useState<'volume' | 'security'>('volume');
  const [pinInput, setPinInput] = useState('');
  const [newPinInput, setNewPinInput] = useState('');
  const [confirmPinInput, setConfirmPinInput] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [showNewPin, setShowNewPin] = useState(false);
  const [showConfirmPin, setShowConfirmPin] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error' | 'warning'; text: string } | null>(null);

  const showMessage = (type: 'success' | 'error' | 'warning', text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 3000);
  };

  const handleVolumeLockToggle = () => {
    if (!parentalControls.settings.requireAuthForChanges || parentalControls.isAuthenticated) {
      const success = parentalControls.updateSettings({
        maxVolumeLock: !parentalControls.settings.maxVolumeLock
      });
      
      if (success) {
        showMessage('success', parentalControls.settings.maxVolumeLock ? 'Volume lock disabled' : 'Volume lock enabled');
      }
    } else {
      showMessage('warning', 'Please authenticate to change settings');
    }
  };

  const handleMaxVolumeChange = (newLimit: number) => {
    if (!parentalControls.settings.requireAuthForChanges || parentalControls.isAuthenticated) {
      const success = parentalControls.updateSettings({
        maxVolumeLimit: newLimit
      });
      
      if (success) {
        showMessage('success', `Maximum volume set to ${newLimit}%`);
      }
    } else {
      showMessage('warning', 'Please authenticate to change settings');
    }
  };

  const handleSetPin = () => {
    if (!parentalControls.settings.pinCode) {
      // Setting new PIN
      if (newPinInput.length < 4) {
        showMessage('error', 'PIN must be at least 4 digits');
        return;
      }
      
      if (newPinInput !== confirmPinInput) {
        showMessage('error', 'PINs do not match');
        return;
      }
      
      const success = parentalControls.setPinCode(null, newPinInput);
      if (success) {
        showMessage('success', 'PIN set successfully');
        setNewPinInput('');
        setConfirmPinInput('');
      }
    } else {
      // Changing existing PIN
      if (!pinInput || pinInput !== parentalControls.settings.pinCode) {
        showMessage('error', 'Current PIN is incorrect');
        return;
      }
      
      if (newPinInput.length < 4) {
        showMessage('error', 'New PIN must be at least 4 digits');
        return;
      }
      
      if (newPinInput !== confirmPinInput) {
        showMessage('error', 'New PINs do not match');
        return;
      }
      
      const success = parentalControls.setPinCode(pinInput, newPinInput);
      if (success) {
        showMessage('success', 'PIN changed successfully');
        setPinInput('');
        setNewPinInput('');
        setConfirmPinInput('');
      }
    }
  };

  const handleRemovePin = () => {
    if (pinInput === parentalControls.settings.pinCode) {
      const success = parentalControls.removePinCode(pinInput);
      if (success) {
        showMessage('success', 'PIN removed successfully');
        setPinInput('');
      }
    } else {
      showMessage('error', 'PIN is incorrect');
    }
  };

  const handleAuthenticate = () => {
    const success = parentalControls.authenticate(pinInput);
    if (success) {
      showMessage('success', 'Authenticated successfully');
      setPinInput('');
    } else {
      showMessage('error', 'Authentication failed');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
      <div className="bg-background-elevated rounded-xl p-6 max-w-md mx-auto w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-neutral-50 flex items-center gap-2">
            <Shield className="w-5 h-5 text-semantic-accent" />
            Parental Controls
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-background-interactive rounded-lg transition-colors"
            aria-label="Close parental controls"
          >
            <X className="w-5 h-5 text-neutral-100" />
          </button>
        </div>

        {/* Authentication Status */}
        <div className="mb-4 p-3 bg-semantic-accent/10 border border-semantic-accent/30 rounded-lg">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-neutral-100">
              Authentication Status:
            </span>
            <span className={`text-sm font-bold flex items-center gap-1 ${
              parentalControls.isAuthenticated ? 'text-semantic-success' : 'text-semantic-warning'
            }`}>
              {parentalControls.isAuthenticated ? (
                <>
                  <Unlock className="w-4 h-4" />
                  Authenticated
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  Locked
                </>
              )}
            </span>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setActiveTab('volume')}
            className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${
              activeTab === 'volume'
                ? 'bg-semantic-accent text-white'
                : 'bg-background-interactive text-neutral-100 hover:bg-background-interactive/80'
            }`}
          >
            Volume Limits
          </button>
          <button
            onClick={() => setActiveTab('security')}
            className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${
              activeTab === 'security'
                ? 'bg-semantic-accent text-white'
                : 'bg-background-interactive text-neutral-100 hover:bg-background-interactive/80'
            }`}
          >
            Security
          </button>
        </div>

        {/* Message Display */}
        {message && (
          <div className={`mb-4 p-3 rounded-lg border ${
            message.type === 'success' ? 'bg-semantic-success/10 border-semantic-success/30 text-semantic-success' :
            message.type === 'error' ? 'bg-semantic-danger/10 border-semantic-danger/30 text-semantic-danger' :
            'bg-semantic-warning/10 border-semantic-warning/30 text-semantic-warning'
          }`}>
            <p className="text-sm font-medium">{message.text}</p>
          </div>
        )}

        {/* Volume Limits Tab */}
        {activeTab === 'volume' && (
          <div className="space-y-4">
            {/* Volume Lock Toggle */}
            <div className="bg-background-interactive rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <h3 className="font-semibold text-neutral-100">Volume Lock</h3>
                  <p className="text-sm text-text-secondary">
                    Prevent volume from exceeding the set limit
                  </p>
                </div>
                <button
                  onClick={handleVolumeLockToggle}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    parentalControls.settings.maxVolumeLock ? 'bg-semantic-accent' : 'bg-neutral-600'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      parentalControls.settings.maxVolumeLock ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* Maximum Volume Limit */}
            <div className="bg-background-interactive rounded-lg p-4">
              <h3 className="font-semibold text-neutral-100 mb-3">Maximum Volume Limit</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-neutral-100">Current Limit:</span>
                  <span className="text-lg font-bold text-semantic-accent">
                    {parentalControls.settings.maxVolumeLimit}%
                  </span>
                </div>
                
                <input
                  type="range"
                  min="20"
                  max="70"
                  value={parentalControls.settings.maxVolumeLimit}
                  onChange={(e) => handleMaxVolumeChange(parseInt(e.target.value))}
                  className="w-full"
                  disabled={!parentalControls.settings.maxVolumeLock}
                />
                
                <div className="flex justify-between text-xs text-text-secondary">
                  <span>20% (Very Quiet)</span>
                  <span>50% (AAP Safe)</span>
                  <span>70% (Max Allowed)</span>
                </div>
              </div>
            </div>

            {/* Safety Information */}
            <div className="bg-semantic-warning/10 border border-semantic-warning/30 rounded-lg p-3">
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-semantic-warning flex-shrink-0 mt-0.5" />
                <div className="text-sm text-neutral-100">
                  <p className="font-medium mb-1">Safety Guidelines:</p>
                  <ul className="space-y-1 text-xs">
                    <li>• AAP recommends maximum 50dB for infant sleep</li>
                    <li>• Lower volumes are better for longer sessions</li>
                    <li>• Always monitor baby's comfort level</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Security Tab */}
        {activeTab === 'security' && (
          <div className="space-y-4">
            {/* PIN Authentication */}
            {!parentalControls.isAuthenticated && parentalControls.settings.pinCode && (
              <div className="bg-background-interactive rounded-lg p-4">
                <h3 className="font-semibold text-neutral-100 mb-3">Authenticate</h3>
                <div className="space-y-3">
                  <div className="relative">
                    <input
                      type={showPin ? 'text' : 'password'}
                      value={pinInput}
                      onChange={(e) => setPinInput(e.target.value)}
                      placeholder="Enter PIN"
                      className="w-full px-3 py-2 bg-background-elevated border border-neutral-600 rounded-lg text-neutral-100 placeholder-text-secondary"
                      maxLength={10}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPin(!showPin)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-neutral-400 hover:text-neutral-100"
                    >
                      {showPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  <button
                    onClick={handleAuthenticate}
                    className="w-full py-2 bg-semantic-accent text-white rounded-lg font-medium hover:bg-semantic-accent/90 transition-colors"
                  >
                    Authenticate
                  </button>
                </div>
              </div>
            )}

            {/* Set/Change PIN */}
            <div className="bg-background-interactive rounded-lg p-4">
              <h3 className="font-semibold text-neutral-100 mb-3">
                {parentalControls.settings.pinCode ? 'Change PIN' : 'Set PIN'}
              </h3>
              <div className="space-y-3">
                {parentalControls.settings.pinCode && (
                  <div className="relative">
                    <input
                      type={showPin ? 'text' : 'password'}
                      value={pinInput}
                      onChange={(e) => setPinInput(e.target.value)}
                      placeholder="Current PIN"
                      className="w-full px-3 py-2 bg-background-elevated border border-neutral-600 rounded-lg text-neutral-100 placeholder-text-secondary"
                      maxLength={10}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPin(!showPin)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-neutral-400 hover:text-neutral-100"
                    >
                      {showPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                )}
                
                <div className="relative">
                  <input
                    type={showNewPin ? 'text' : 'password'}
                    value={newPinInput}
                    onChange={(e) => setNewPinInput(e.target.value)}
                    placeholder="New PIN (min 4 digits)"
                    className="w-full px-3 py-2 bg-background-elevated border border-neutral-600 rounded-lg text-neutral-100 placeholder-text-secondary"
                    maxLength={10}
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPin(!showNewPin)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-neutral-400 hover:text-neutral-100"
                  >
                    {showNewPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                
                <div className="relative">
                  <input
                    type={showConfirmPin ? 'text' : 'password'}
                    value={confirmPinInput}
                    onChange={(e) => setConfirmPinInput(e.target.value)}
                    placeholder="Confirm New PIN"
                    className="w-full px-3 py-2 bg-background-elevated border border-neutral-600 rounded-lg text-neutral-100 placeholder-text-secondary"
                    maxLength={10}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPin(!showConfirmPin)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-neutral-400 hover:text-neutral-100"
                  >
                    {showConfirmPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                
                <button
                  onClick={handleSetPin}
                  className="w-full py-2 bg-semantic-accent text-white rounded-lg font-medium hover:bg-semantic-accent/90 transition-colors"
                >
                  {parentalControls.settings.pinCode ? 'Change PIN' : 'Set PIN'}
                </button>
              </div>
            </div>

            {/* Remove PIN */}
            {parentalControls.settings.pinCode && (
              <div className="bg-background-interactive rounded-lg p-4">
                <h3 className="font-semibold text-neutral-100 mb-3">Remove PIN</h3>
                <p className="text-sm text-text-secondary mb-3">
                  Removing the PIN will disable all security features
                </p>
                <div className="space-y-3">
                  <div className="relative">
                    <input
                      type={showPin ? 'text' : 'password'}
                      value={pinInput}
                      onChange={(e) => setPinInput(e.target.value)}
                      placeholder="Enter PIN to remove"
                      className="w-full px-3 py-2 bg-background-elevated border border-neutral-600 rounded-lg text-neutral-100 placeholder-text-secondary"
                      maxLength={10}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPin(!showPin)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-neutral-400 hover:text-neutral-100"
                    >
                      {showPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  <button
                    onClick={handleRemovePin}
                    className="w-full py-2 bg-semantic-danger text-white rounded-lg font-medium hover:bg-semantic-danger/90 transition-colors"
                  >
                    Remove PIN
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ParentalControlsModal;