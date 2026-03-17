
document.addEventListener('DOMContentLoaded', () => {

    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    
    // Note frequencies
    const noteFrequencies = {
        'C4': 261.63, 'Db4': 277.18, 'D4': 293.66, 'Eb4': 311.13, 'E4': 329.63,
        'F4': 349.23, 'Gb4': 369.99, 'G4': 392.00, 'Ab4': 415.30, 'A4': 440.00,
        'Bb4': 466.16, 'B4': 493.88, 'C5': 523.25
    };

    // Keyboard mapping
    const keyMap = {
        'a': 'C4', 'w': 'Db4', 's': 'D4', 'e': 'Eb4', 'd': 'E4',
        'f': 'F4', 't': 'Gb4', 'g': 'G4', 'y': 'Ab4', 'h': 'A4',
        'u': 'Bb4', 'j': 'B4', 'k': 'C5'
    };

    const keys = document.querySelectorAll('.key');
    const toggleLabels = document.getElementById('keys-toggle');
    const instrumentSelect = document.getElementById('instrument-select');
    const pianoContainer = document.querySelector('.piano');

    // Keep track of active notes to prevent multi-triggering holding keys
    const activeNotes = new Set();
    const activeOscillators = {};

    function playNote(noteInfo) {
        if (!noteInfo || activeNotes.has(noteInfo.note)) return;
        
        activeNotes.add(noteInfo.note);
        const { note, element } = noteInfo;

        if (element) {
            element.classList.add('active');
        }

        const frequency = noteFrequencies[note];
        if (!frequency) return;

        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        let filterNode = null;
        let vibratoOsc = null;

        // Instrument Types
        const instrumentType = instrumentSelect.value;
        if (instrumentType === 'piano') {
             // Basic approximation of a piano sound
            oscillator.type = 'triangle';
            gainNode.gain.setValueAtTime(0, audioContext.currentTime);
            gainNode.gain.linearRampToValueAtTime(1, audioContext.currentTime + 0.02); // Attack
            gainNode.gain.exponentialRampToValueAtTime(0.2, audioContext.currentTime + 0.2); // Decay
            gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 2); // Release/Sustain decay
        } else if (instrumentType === 'synth') {
            oscillator.type = 'sawtooth';
            gainNode.gain.setValueAtTime(0, audioContext.currentTime);
            gainNode.gain.linearRampToValueAtTime(0.3, audioContext.currentTime + 0.1);
        } else if (instrumentType === 'guitar') {
            // Plucked string approximation
            oscillator.type = 'sawtooth'; // Rich harmonics
            gainNode.gain.setValueAtTime(0, audioContext.currentTime);
            gainNode.gain.linearRampToValueAtTime(1, audioContext.currentTime + 0.01); // Fast attack
            gainNode.gain.exponentialRampToValueAtTime(0.2, audioContext.currentTime + 0.5); // Rapid decay
            gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 2.5); // Long release

            // Lowpass filter to muffle the sound quickly (simulating string damping)
            filterNode = audioContext.createBiquadFilter();
            filterNode.type = 'lowpass';
            filterNode.frequency.setValueAtTime(4000, audioContext.currentTime); // Start bright
            filterNode.frequency.exponentialRampToValueAtTime(300, audioContext.currentTime + 1.0); // Dampen quickly
        } else if (instrumentType === 'violin') {
            // Bowed string approximation
            oscillator.type = 'sawtooth';
            
            // Slow attack for the bow
            gainNode.gain.setValueAtTime(0, audioContext.currentTime);
            gainNode.gain.linearRampToValueAtTime(0.4, audioContext.currentTime + 0.3);

            // Vibrato (pitch modulation) for expressiveness
            vibratoOsc = audioContext.createOscillator();
            vibratoOsc.type = 'sine';
            vibratoOsc.frequency.setValueAtTime(6, audioContext.currentTime); // 6 Hz vibrato
            
            const vibratoGain = audioContext.createGain();
            vibratoGain.gain.setValueAtTime(10, audioContext.currentTime); // Pitch depth
            
            vibratoOsc.connect(vibratoGain);
            vibratoGain.connect(oscillator.frequency);
            vibratoOsc.start(audioContext.currentTime);

            // Filter out harsh highs
            filterNode = audioContext.createBiquadFilter();
            filterNode.type = 'lowpass';
            filterNode.frequency.setValueAtTime(2500, audioContext.currentTime); 
            filterNode.Q.value = 1; // Slight resonance
        } else if (instrumentType === 'veena') {
            // Plucked string with rich resonance (Indian Veena)
            oscillator.type = 'sawtooth';
            gainNode.gain.setValueAtTime(0, audioContext.currentTime);
            gainNode.gain.linearRampToValueAtTime(1, audioContext.currentTime + 0.015); // Fast attack
            gainNode.gain.exponentialRampToValueAtTime(0.3, audioContext.currentTime + 0.6); // Sustained resonance
            gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 4.0); // Long release

            // Filter to emulate the kudam (resonator) and give it that "twang"
            filterNode = audioContext.createBiquadFilter();
            filterNode.type = 'lowpass';
            filterNode.frequency.setValueAtTime(5000, audioContext.currentTime); // Sharp initial pluck
            filterNode.frequency.exponentialRampToValueAtTime(600, audioContext.currentTime + 1.5); // Settle into resonant tone
            filterNode.Q.value = 2; // Slight resonance for the metallic twang
        }

        oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime);
        
        // Routing
        if (filterNode) {
            oscillator.connect(filterNode);
            filterNode.connect(gainNode);
        } else {
            oscillator.connect(gainNode);
        }
        
        gainNode.connect(audioContext.destination);
        
        oscillator.start(audioContext.currentTime);
        
        // Stop automatically for plucked/struck instruments
        if(instrumentType === 'piano' || instrumentType === 'guitar' || instrumentType === 'veena'){
           oscillator.stop(audioContext.currentTime + 4.0);
           if (vibratoOsc) vibratoOsc.stop(audioContext.currentTime + 4.0);
        }
        
        // Store so we can stop it later
        activeOscillators[note] = { oscillator, gainNode, element, vibratoOsc };
    }

    function stopNote(noteInfo) {
        if (!noteInfo) return;
        const { note, element } = noteInfo;
        
        if (element) {
            element.classList.remove('active');
        }
        
        activeNotes.delete(note);

        const currentOsc = activeOscillators[note];
        if (currentOsc) {
            const { oscillator, gainNode, vibratoOsc } = currentOsc;
            
            // Apply release envelope
            const now = audioContext.currentTime;
            gainNode.gain.cancelScheduledValues(now);
            gainNode.gain.setValueAtTime(gainNode.gain.value, now);
            gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.1); // Quick release
            
            oscillator.stop(now + 0.15);
            if (vibratoOsc) vibratoOsc.stop(now + 0.15);
            delete activeOscillators[note];
        }
    }

    // Helper to find note and element
    function getNoteInfoFromEvent(e) {
        if (e.type.includes('mouse') || e.type.includes('pointer')) {
            const keyEl = e.target.closest('.key');
            if (keyEl) return { note: keyEl.dataset.note, element: keyEl };
        } else if (e.type.includes('key')) {
            const key = e.key.toLowerCase();
            const note = keyMap[key];
            if (note) {
                const element = document.querySelector(`[data-note="${note}"]`);
                return { note, element };
            }
        }
        return null;
    }

    // --- Event Listeners ---

    // Mouse events
    keys.forEach(key => {
        key.addEventListener('mousedown', (e) => {
            // Must resume audio context on first interaction
            if (audioContext.state === 'suspended') audioContext.resume();
            playNote({ note: key.dataset.note, element: key });
        });
        
        key.addEventListener('mouseup', (e) => {
             stopNote({ note: key.dataset.note, element: key });
        });

        // Handle case where mouse leaves key while holding click
        key.addEventListener('mouseleave', (e) => {
             stopNote({ note: key.dataset.note, element: key });
        });
    });

    // Keyboard events
    window.addEventListener('keydown', (e) => {
        if (e.repeat) return; // Ignore returning events when key is held down
        if (audioContext.state === 'suspended') audioContext.resume();
        playNote(getNoteInfoFromEvent(e));
    });

    window.addEventListener('keyup', (e) => {
        stopNote(getNoteInfoFromEvent(e));
    });

    // Toggle Labels
    toggleLabels.addEventListener('change', (e) => {
        if (e.target.checked) {
            pianoContainer.classList.remove('hide-labels');
        } else {
            pianoContainer.classList.add('hide-labels');
        }
    });

});
