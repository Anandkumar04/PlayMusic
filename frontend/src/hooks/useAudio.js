import { useState, useRef, useCallback, useEffect } from 'react';

const noteFrequencies = {
    'C4': 261.63, 'Db4': 277.18, 'D4': 293.66, 'Eb4': 311.13, 'E4': 329.63,
    'F4': 349.23, 'Gb4': 369.99, 'G4': 392.00, 'Ab4': 415.30, 'A4': 440.00,
    'Bb4': 466.16, 'B4': 493.88, 'C5': 523.25
};

export const useAudio = (instrument) => {
    const audioCtxRef = useRef(null);
    const activeOscillators = useRef({});
    const [activeNotes, setActiveNotes] = useState(new Set());

    useEffect(() => {
        audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)();
        return () => {
            if (audioCtxRef.current?.state !== 'closed') {
                audioCtxRef.current?.close();
            }
        };
    }, []);

    const playNote = useCallback((note) => {
        const audioContext = audioCtxRef.current;
        if (!audioContext || activeOscillators.current[note]) return;
        
        if (audioContext.state === 'suspended') audioContext.resume();

        const frequency = noteFrequencies[note];
        if (!frequency) return;

        setActiveNotes(prev => new Set(prev).add(note));

        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        let filterNode = null;
        let vibratoOsc = null;

        if (instrument === 'piano') {
            oscillator.type = 'triangle';
            gainNode.gain.setValueAtTime(0, audioContext.currentTime);
            gainNode.gain.linearRampToValueAtTime(1, audioContext.currentTime + 0.02);
            gainNode.gain.exponentialRampToValueAtTime(0.2, audioContext.currentTime + 0.2);
            gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 2);
        } else if (instrument === 'synth') {
            oscillator.type = 'sawtooth';
            gainNode.gain.setValueAtTime(0, audioContext.currentTime);
            gainNode.gain.linearRampToValueAtTime(0.3, audioContext.currentTime + 0.1);
        } else if (instrument === 'guitar') {
            oscillator.type = 'sawtooth';
            gainNode.gain.setValueAtTime(0, audioContext.currentTime);
            gainNode.gain.linearRampToValueAtTime(1, audioContext.currentTime + 0.01);
            gainNode.gain.exponentialRampToValueAtTime(0.2, audioContext.currentTime + 0.5);
            gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 2.5);

            filterNode = audioContext.createBiquadFilter();
            filterNode.type = 'lowpass';
            filterNode.frequency.setValueAtTime(4000, audioContext.currentTime);
            filterNode.frequency.exponentialRampToValueAtTime(300, audioContext.currentTime + 1.0);
        } else if (instrument === 'violin') {
            oscillator.type = 'sawtooth';
            gainNode.gain.setValueAtTime(0, audioContext.currentTime);
            gainNode.gain.linearRampToValueAtTime(0.4, audioContext.currentTime + 0.3);

            vibratoOsc = audioContext.createOscillator();
            vibratoOsc.type = 'sine';
            vibratoOsc.frequency.setValueAtTime(6, audioContext.currentTime);
            
            const vibratoGain = audioContext.createGain();
            vibratoGain.gain.setValueAtTime(10, audioContext.currentTime);
            vibratoOsc.connect(vibratoGain);
            vibratoGain.connect(oscillator.frequency);
            vibratoOsc.start(audioContext.currentTime);

            filterNode = audioContext.createBiquadFilter();
            filterNode.type = 'lowpass';
            filterNode.frequency.setValueAtTime(2500, audioContext.currentTime); 
            filterNode.Q.value = 1;
        } else if (instrument === 'veena') {
            oscillator.type = 'sawtooth';
            gainNode.gain.setValueAtTime(0, audioContext.currentTime);
            gainNode.gain.linearRampToValueAtTime(1, audioContext.currentTime + 0.015);
            gainNode.gain.exponentialRampToValueAtTime(0.3, audioContext.currentTime + 0.6);
            gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 4.0);

            filterNode = audioContext.createBiquadFilter();
            filterNode.type = 'lowpass';
            filterNode.frequency.setValueAtTime(5000, audioContext.currentTime);
            filterNode.frequency.exponentialRampToValueAtTime(600, audioContext.currentTime + 1.5);
            filterNode.Q.value = 2;
        }

        oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime);
        
        if (filterNode) {
            oscillator.connect(filterNode);
            filterNode.connect(gainNode);
        } else {
            oscillator.connect(gainNode);
        }
        
        gainNode.connect(audioContext.destination);
        oscillator.start(audioContext.currentTime);
        
        const stopTime = (instrument === 'veena') ? 4.0 : 2.5;
        if(['piano', 'guitar', 'veena'].includes(instrument)){
           oscillator.stop(audioContext.currentTime + stopTime);
           if (vibratoOsc) vibratoOsc.stop(audioContext.currentTime + stopTime);
        }
        
        activeOscillators.current[note] = { oscillator, gainNode, vibratoOsc };
    }, [instrument]);

    const stopNote = useCallback((note) => {
        const audioContext = audioCtxRef.current;
        const currentOsc = activeOscillators.current[note];
        
        setActiveNotes(prev => {
            const newSet = new Set(prev);
            newSet.delete(note);
            return newSet;
        });

        if (currentOsc && audioContext) {
            const { oscillator, gainNode, vibratoOsc } = currentOsc;
            const now = audioContext.currentTime;
            
            gainNode.gain.cancelScheduledValues(now);
            gainNode.gain.setValueAtTime(gainNode.gain.value, now);
            gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
            
            oscillator.stop(now + 0.15);
            if (vibratoOsc) vibratoOsc.stop(now + 0.15);
            delete activeOscillators.current[note];
        }
    }, []);

    return { playNote, stopNote, activeNotes };
};
