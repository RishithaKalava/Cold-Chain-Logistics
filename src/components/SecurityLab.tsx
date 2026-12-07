import React, { useState } from 'react';
import { Container } from '../types/coldchain';
import { 
  encryptAesGcm, 
  decryptAesGcm, 
  computeHmacSha256, 
  verifyHmacSha256, 
  flipBitsInHex 
} from '../services/cryptoService';
import { 
  Lock, 
  Unlock, 
  ShieldCheck, 
  ShieldAlert, 
  Key, 
  Fingerprint, 
  FileCode, 
  RefreshCw,
  CheckCircle,
  AlertTriangle,
  Play
} from 'lucide-react';

interface SecurityLabProps {
  containers: Container[];
  onUpdateContainerSecurity: (containerId: string, updatedRecord: any) => void;
}

export const SecurityLab: React.FC<SecurityLabProps> = ({
  containers,
  onUpdateContainerSecurity,
}) => {
  const [selectedId, setSelectedId] = useState<string>(containers[0]?.id || 'CONT-VAC-8021');
  const [customInputText, setCustomInputText] = useState<string>('SAMPLE_TELEMETRY|TEMP:4.5C|BATCH:BN-TEST-01');
  const [aesResult, setAesResult] = useState<any>(null);
  const [decryptionStatus, setDecryptionStatus] = useState<any>(null);
  const [isTamperedState, setIsTamperedState] = useState<boolean>(false);
  const [isVerifying, setIsVerifying] = useState<boolean>(false);

  // HMAC Lab State
  const [hmacStatus, setHmacStatus] = useState<{
    verified: boolean;
    message: string;
    computedHmac?: string;
    recordedHmac?: string;
  } | null>(null);

  const container = containers.find((c) => c.id === selectedId) || containers[0];

  // Run live AES-GCM encryption on demand
  const handleRunAesEncrypt = async () => {
    setIsVerifying(true);
    const result = await encryptAesGcm(customInputText);
    setAesResult(result);
    setIsTamperedState(false);

    // Auto verify decrypt to show round-trip works
    const dec = await decryptAesGcm(result.ciphertextHex, result.ivHex, result.tagHex);
    setDecryptionStatus(dec);
    setIsVerifying(false);
  };

  // Simulate Bit-Flip / Tampering on AES Ciphertext
  const handleTamperCiphertext = async () => {
    if (!aesResult) return;
    setIsVerifying(true);
    // Flip bits in the 2nd byte of ciphertext
    const corruptedCipherHex = flipBitsInHex(aesResult.ciphertextHex, 2);
    setIsTamperedState(true);

    // Attempt decryption with corrupted ciphertext
    const dec = await decryptAesGcm(corruptedCipherHex, aesResult.ivHex, aesResult.tagHex);
    setDecryptionStatus(dec);
    setIsVerifying(false);
  };

  // Restore untampered ciphertext
  const handleRestoreCiphertext = async () => {
    if (!aesResult) return;
    setIsVerifying(true);
    setIsTamperedState(false);
    const dec = await decryptAesGcm(aesResult.ciphertextHex, aesResult.ivHex, aesResult.tagHex);
    setDecryptionStatus(dec);
    setIsVerifying(false);
  };

  // HMAC Integrity Check
  const handleVerifyContainerHmac = async (simulateCorruption: boolean) => {
    if (!container) return;
    setIsVerifying(true);

    let payloadString = JSON.stringify({
      containerId: container.id,
      product: container.productType,
      batch: container.batchNumber,
      temp: container.currentTemp,
      humidity: container.humidity,
      seal: container.sealStatus,
      origin: container.location.origin,
      dest: container.location.destination,
      timestamp: container.lastUpdated,
    });

    if (simulateCorruption) {
      // Intentionally forge temperature in payload without updating the cryptographic signature
      const forged = JSON.parse(payloadString);
      forged.temp = 88.5; // Malicious database edit
      payloadString = JSON.stringify(forged);
    }

    const recordedHmac = container.security.hmacSignatureHex;
    const computedHmac = await computeHmacSha256(payloadString);
    const isValid = await verifyHmacSha256(payloadString, recordedHmac);

    if (isValid) {
      setHmacStatus({
        verified: true,
        message: 'AUTHENTICITY VERIFIED: Record HMAC-SHA256 signature is valid. No unauthorized data modifications.',
        computedHmac,
        recordedHmac,
      });
    } else {
      setHmacStatus({
        verified: false,
        message: 'INTEGRITY VIOLATION DETECTED: Computed HMAC does not match recorded signature! Record has been tampered with in storage.',
        computedHmac,
        recordedHmac,
      });
    }

    setIsVerifying(false);
  };

  return (
    <div className="space-y-6">
      {/* Overview & Security Posture Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
              <span>Cold-Chain Cryptographic Integrity & Security Engine</span>
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Demonstrates real <strong>AES-256-GCM</strong> authenticated encryption with 128-bit MAC validation, plus <strong>HMAC-SHA256</strong> data integrity signatures for regulatory GDP compliance.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-300">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>AES-256-GCM: <strong>ACTIVE</strong></span>
            </div>
            <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-300">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>HMAC-SHA256: <strong>ACTIVE</strong></span>
            </div>
          </div>
        </div>
      </div>

      {/* Two-Column Lab Interface */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* PANEL 1: AES-256-GCM Authenticated Encryption */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
          <div className="border-b border-slate-800 pb-3 flex items-center justify-between">
            <div>
              <h4 className="text-sm font-bold text-white flex items-center gap-2">
                <Lock className="w-4 h-4 text-sky-400" />
                <span>AES-256-GCM Authenticated Cipher Workbench</span>
              </h4>
              <p className="text-xs text-slate-400 mt-0.5">
                Galois/Counter Mode provides simultaneous confidentiality and cryptographic authentication.
              </p>
            </div>
          </div>

          {/* Input text to encrypt */}
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Plaintext Telemetry Payload:
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={customInputText}
                onChange={(e) => setCustomInputText(e.target.value)}
                className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs font-mono text-white focus:outline-hidden focus:border-sky-500"
              />
              <button
                onClick={handleRunAesEncrypt}
                className="px-3.5 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold transition-colors flex items-center gap-1 shrink-0"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Encrypt</span>
              </button>
            </div>
          </div>

          {/* Cryptographic breakdown */}
          {aesResult && (
            <div className="space-y-3 pt-2">
              <div>
                <span className="text-[11px] font-semibold text-slate-400 block mb-1">
                  1. Initialization Vector (96-bit Random Nonce):
                </span>
                <div className="bg-slate-950 border border-slate-800 rounded p-2 text-xs font-mono text-cyan-400 break-all select-all">
                  {aesResult.ivHex}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[11px] font-semibold text-slate-400">
                    2. AES-256-GCM Ciphertext (Hex):
                  </span>
                  {isTamperedState && (
                    <span className="text-[10px] font-bold text-rose-400 uppercase tracking-wider">
                      [BIT-FLIPPED TAMPER ACTIVE]
                    </span>
                  )}
                </div>
                <div
                  className={`bg-slate-950 border rounded p-2 text-xs font-mono break-all select-all ${
                    isTamperedState ? 'border-rose-500/50 text-rose-300' : 'border-slate-800 text-amber-300'
                  }`}
                >
                  {isTamperedState
                    ? flipBitsInHex(aesResult.ciphertextHex, 2)
                    : aesResult.ciphertextHex}
                </div>
              </div>

              <div>
                <span className="text-[11px] font-semibold text-slate-400 block mb-1">
                  3. Authentication Tag (128-bit MAC Tag):
                </span>
                <div className="bg-slate-950 border border-slate-800 rounded p-2 text-xs font-mono text-emerald-400 break-all select-all">
                  {aesResult.tagHex}
                </div>
              </div>

              {/* Attack Simulation Buttons */}
              <div className="flex items-center gap-2 pt-2">
                {!isTamperedState ? (
                  <button
                    onClick={handleTamperCiphertext}
                    className="flex-1 py-2 px-3 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 text-xs font-semibold transition-colors flex items-center justify-center gap-1.5"
                  >
                    <ShieldAlert className="w-3.5 h-3.5" />
                    <span>Inject Bit-Flip Attack (Tamper Ciphertext)</span>
                  </button>
                ) : (
                  <button
                    onClick={handleRestoreCiphertext}
                    className="flex-1 py-2 px-3 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-semibold transition-colors flex items-center justify-center gap-1.5"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Restore Genuine Ciphertext</span>
                  </button>
                )}
              </div>

              {/* Decryption Verification Outcome */}
              {decryptionStatus && (
                <div
                  className={`p-3.5 rounded-lg border text-xs font-medium ${
                    decryptionStatus.success
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                      : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
                  }`}
                >
                  <div className="flex items-start gap-2">
                    {decryptionStatus.success ? (
                      <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                    )}
                    <div>
                      <div className="font-bold">
                        {decryptionStatus.success
                          ? 'DECRYPTION & AUTHENTICATION TAG SUCCESS'
                          : 'CRYPTOGRAPHIC AUTHENTICATION TAG FAILED!'}
                      </div>
                      <p className="mt-1 text-[11px] opacity-90">
                        {decryptionStatus.success
                          ? `Decrypted Plaintext: "${decryptionStatus.plaintext}"`
                          : decryptionStatus.error}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* PANEL 2: HMAC-SHA256 Integrity Verification */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
          <div className="border-b border-slate-800 pb-3 flex items-center justify-between">
            <div>
              <h4 className="text-sm font-bold text-white flex items-center gap-2">
                <Fingerprint className="w-4 h-4 text-emerald-400" />
                <span>HMAC-SHA256 Telemetry Integrity Verifier</span>
              </h4>
              <p className="text-xs text-slate-400 mt-0.5">
                Verifies database records against silent alteration or unauthorized sensor modification.
              </p>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Select Container to Audit:
            </label>
            <select
              value={selectedId}
              onChange={(e) => setSelectedId(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs font-mono text-white focus:outline-hidden"
            >
              {containers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.id} — {c.productType}
                </option>
              ))}
            </select>
          </div>

          {/* Stored Signature Details */}
          <div className="space-y-3">
            <div>
              <span className="text-[11px] font-semibold text-slate-400 block mb-1">
                Canonical Telemetry Payload:
              </span>
              <div className="bg-slate-950 border border-slate-800 rounded p-2 text-xs font-mono text-slate-300 break-all select-all max-h-24 overflow-y-auto">
                {JSON.stringify(
                  {
                    containerId: container.id,
                    product: container.productType,
                    batch: container.batchNumber,
                    temp: container.currentTemp,
                    humidity: container.humidity,
                    seal: container.sealStatus,
                    origin: container.location.origin,
                    dest: container.location.destination,
                  },
                  null,
                  2
                )}
              </div>
            </div>

            <div>
              <span className="text-[11px] font-semibold text-slate-400 block mb-1">
                Stored Cryptographic HMAC-SHA256 Signature:
              </span>
              <div className="bg-slate-950 border border-slate-800 rounded p-2 text-xs font-mono text-emerald-400 break-all select-all">
                {container.security.hmacSignatureHex || 'Pending initialization...'}
              </div>
            </div>

            {/* Verification action buttons */}
            <div className="flex flex-col sm:flex-row gap-2 pt-2">
              <button
                onClick={() => handleVerifyContainerHmac(false)}
                className="flex-1 py-2 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-colors flex items-center justify-center gap-1.5"
              >
                <CheckCircle className="w-3.5 h-3.5" />
                <span>Verify Record Integrity</span>
              </button>

              <button
                onClick={() => handleVerifyContainerHmac(true)}
                className="flex-1 py-2 px-3 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 text-xs font-semibold transition-colors flex items-center justify-center gap-1.5"
              >
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>Simulate Record Tampering</span>
              </button>
            </div>

            {/* HMAC Result Banner */}
            {hmacStatus && (
              <div
                className={`p-3.5 rounded-lg border text-xs font-medium mt-3 ${
                  hmacStatus.verified
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                    : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
                }`}
              >
                <div className="flex items-start gap-2">
                  {hmacStatus.verified ? (
                    <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  ) : (
                    <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <div className="font-bold">
                      {hmacStatus.verified ? 'HMAC VERIFICATION PASSED' : 'HMAC INTEGRITY BREACH!'}
                    </div>
                    <p className="mt-1 text-[11px] opacity-90">{hmacStatus.message}</p>
                    {!hmacStatus.verified && (
                      <div className="mt-2 text-[10px] font-mono space-y-1 bg-slate-950/80 p-2 rounded">
                        <div>Computed HMAC: {hmacStatus.computedHmac?.slice(0, 32)}...</div>
                        <div>Recorded HMAC: {hmacStatus.recordedHmac?.slice(0, 32)}...</div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
