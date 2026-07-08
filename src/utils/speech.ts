// Senior-friendly Speech and Haptics utility

export function speakText(text: string, lang: "en" | "zu" = "en") {
  if (!("speechSynthesis" in window)) {
    console.warn("Speech synthesis not supported in this browser.");
    return;
  }

  // Cancel any ongoing speech first
  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  
  // Set voice options
  // For isiZulu, we try to fall back to standard South African voice if available (en-ZA), or a gentle slower speech rate.
  if (lang === "zu") {
    utterance.lang = "zu-ZA"; 
  } else {
    utterance.lang = "en-ZA"; // English South Africa!
  }

  // Seniors prefer slightly slower, clearer speech
  utterance.rate = 0.85; 
  utterance.pitch = 1.0;

  window.speechSynthesis.speak(utterance);
}

export function playVibe() {
  if ("vibrate" in navigator) {
    try {
      // Gentle double tap haptic feedback
      navigator.vibrate([40, 30, 40]);
    } catch (e) {
      // Silently handle if iframe sandboxing restricts vibration
    }
  }
}

// Simple synth audio beep as a sound fallback when vibration isn't permitted by sandbox
export function playBeep() {
  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.type = "sine";
    osc.frequency.setValueAtTime(440, ctx.currentTime); // A4 note
    
    gain.gain.setValueAtTime(0.05, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    osc.start();
    osc.stop(ctx.currentTime + 0.15);
  } catch (e) {
    // Ignore context blocked or sandboxed audio errors
  }
}
