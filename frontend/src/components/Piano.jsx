import { useEffect } from 'react';
import { motion } from 'framer-motion';

const keyMap = [
  { note: 'C4', label: 'A', type: 'white' },
  { note: 'Db4', label: 'W', type: 'black' },
  { note: 'D4', label: 'S', type: 'white' },
  { note: 'Eb4', label: 'E', type: 'black' },
  { note: 'E4', label: 'D', type: 'white' },
  { note: 'F4', label: 'F', type: 'white' },
  { note: 'Gb4', label: 'T', type: 'black' },
  { note: 'G4', label: 'G', type: 'white' },
  { note: 'Ab4', label: 'Y', type: 'black' },
  { note: 'A4', label: 'H', type: 'white' },
  { note: 'Bb4', label: 'U', type: 'black' },
  { note: 'B4', label: 'J', type: 'white' },
  { note: 'C5', label: 'K', type: 'white' },
];

const keyboardMap = {
  'a': 'C4', 'w': 'Db4', 's': 'D4', 'e': 'Eb4', 'd': 'E4',
  'f': 'F4', 't': 'Gb4', 'g': 'G4', 'y': 'Ab4', 'h': 'A4',
  'u': 'Bb4', 'j': 'B4', 'k': 'C5'
};

export default function Piano({ playNote, stopNote, activeNotes, showLabels }) {
  
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.repeat) return;
      const key = e.key.toLowerCase();
      const note = keyboardMap[key];
      if (note) playNote(note);
    };

    const handleKeyUp = (e) => {
      const key = e.key.toLowerCase();
      const note = keyboardMap[key];
      if (note) stopNote(note);
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [playNote, stopNote]);

  return (
    <section className="w-full overflow-x-auto py-8 md:py-12 perspective-1000 scrollbar-hide px-4 md:px-0">
      <ul className="flex bg-slate-950 p-4 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.5),inset_0_2px_2px_rgba(255,255,255,0.1),inset_0_-2px_5px_rgba(0,0,0,0.5)] relative min-w-max mx-auto md:w-max mx-auto">
        {keyMap.map((k) => {
            const isActive = activeNotes.has(k.note);
            return (
              <motion.li
                key={k.note}
                className={`relative cursor-pointer rounded-b-md flex justify-center items-end pb-5 font-semibold select-none
                  ${k.type === 'white' ? 'key-white' : 'key-black'}
                  ${isActive ? 'active' : ''}
                `}
                onMouseDown={() => playNote(k.note)}
                onMouseUp={() => stopNote(k.note)}
                onMouseLeave={() => stopNote(k.note)}
                onTouchStart={(e) => { e.preventDefault(); playNote(k.note); }}
                onTouchEnd={(e) => { e.preventDefault(); stopNote(k.note); }}
              >
                <span className={`text-sm pointer-events-none transition-opacity duration-300 ${showLabels ? 'opacity-80' : 'opacity-0'} ${k.type === 'white' ? 'text-slate-300' : 'text-slate-500 pb-2'}`}>
                  {k.label}
                </span>
                {isActive && (
                  <motion.div
                    layoutId="glow"
                    className="absolute inset-0 bg-white/20 rounded-b-md"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  />
                )}
              </motion.li>
            );
        })}
      </ul>
    </section>
  );
}
