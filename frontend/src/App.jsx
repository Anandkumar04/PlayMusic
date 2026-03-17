import { useState } from 'react';
import { Settings2, Music } from 'lucide-react';
import { motion } from 'framer-motion';
import Piano from './components/Piano';
import { useAudio } from './hooks/useAudio';
import { fetchAPI } from './api';
import { useEffect } from 'react';
import './App.css';

function App() {
  const [instrument, setInstrument] = useState('piano');
  const [showLabels, setShowLabels] = useState(true);
  const [backendStatus, setBackendStatus] = useState('Checking...');
  
  const { playNote, stopNote, activeNotes } = useAudio(instrument);

  useEffect(() => {
    // Check if the deployed backend is reachable
    fetchAPI('/api/health')
      .then(data => {
        if (data && data.status === 'OK') {
          setBackendStatus('Connected to Backend');
        }
      })
      .catch(() => setBackendStatus('Backend Unreachable'));
  }, []);

  return (
    <div className="w-full max-w-6xl mx-auto p-4 md:p-8 flex flex-col gap-8 md:gap-12 relative z-10 overflow-hidden">
      
      {/* Animated Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none -z-10">
        <motion.div 
          className="absolute top-[20%] left-[20%] w-96 h-96 bg-primary/20 rounded-full blur-3xl"
          animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div 
          className="absolute bottom-[20%] right-[20%] w-96 h-96 bg-accent/20 rounded-full blur-3xl"
          animate={{ scale: [1, 1.3, 1], opacity: [0.3, 0.6, 0.3] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut", delay: 1 }}
        />
      </div>

      <header className="glass-header text-center p-8">
        <motion.h1 
          className="gradient-text text-4xl md:text-6xl font-bold mb-2 flex items-center justify-center gap-3 md:gap-4"
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
        >
          <Music className="w-12 h-12 text-primary" />
          Melody Master
        </motion.h1>
        <p className="text-slate-400 text-lg">Learn chords, scales, and play along.</p>
      </header>

      <main>
        <section className="glass-panel flex flex-col md:flex-row justify-between items-center gap-6 mb-8">
          <div className="flex flex-col sm:flex-row items-center gap-4 w-full md:w-auto">
            <Settings2 className="text-primaryLight" />
            <label htmlFor="instrument-select" className="font-semibold text-slate-50">Instrument:</label>
            <select 
              id="instrument-select" 
              className="bg-slate-950 border border-white/10 rounded-xl px-4 py-3 text-slate-50 focus:outline-none focus:border-primary transition-colors cursor-pointer w-full sm:w-auto text-center sm:text-left"
              value={instrument}
              onChange={(e) => setInstrument(e.target.value)}
            >
              <option value="piano">Grand Piano</option>
              <option value="synth">Synthesizer</option>
              <option value="guitar">Acoustic Guitar</option>
              <option value="violin">Violin</option>
              <option value="veena">Veena</option>
            </select>
          </div>
          
          <div className="flex items-center justify-between sm:justify-center gap-4 w-full md:w-auto">
            <span className="font-semibold">Show Keys</span>
            <label className="relative inline-block w-14 h-8 cursor-pointer">
              <input 
                type="checkbox" 
                className="sr-only peer" 
                checked={showLabels}
                onChange={() => setShowLabels(!showLabels)}
              />
              <div className="w-14 h-8 bg-slate-900 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-6 peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[4px] after:bg-slate-400 peer-checked:after:bg-white after:border-gray-300 after:border after:rounded-full after:h-7 after:w-7 after:transition-all peer-checked:bg-primary border border-white/10"></div>
            </label>
          </div>
        </section>

        <Piano 
          playNote={playNote} 
          stopNote={stopNote} 
          activeNotes={activeNotes} 
          showLabels={showLabels} 
        />
        
        <section className="glass-panel mt-12">
          <h2 className="text-2xl md:text-3xl text-primaryLight mb-6 font-semibold">Quick References</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
            <motion.div whileHover={{ y: -5 }} className="bg-white/5 border border-white/10 rounded-2xl p-5 md:p-6 transition-colors hover:border-primary/50">
              <h3 className="text-xl font-semibold mb-2">C Major Scale</h3>
              <p className="text-accent font-bold text-2xl mb-2 tracking-widest">C - D - E - F - G - A - B</p>
              <p className="text-slate-400">The foundation of western music, containing only natural notes (white keys).</p>
            </motion.div>
            <motion.div whileHover={{ y: -5 }} className="bg-white/5 border border-white/10 rounded-2xl p-5 md:p-6 transition-colors hover:border-primary/50">
              <h3 className="text-xl font-semibold mb-2">Common Chords</h3>
              <ul className="text-slate-400 space-y-2">
                  <li><strong className="text-primaryLight font-medium">C Major:</strong> C - E - G</li>
                  <li><strong className="text-primaryLight font-medium">G Major:</strong> G - B - D</li>
                  <li><strong className="text-primaryLight font-medium">A Minor:</strong> A - C - E</li>
                  <li><strong className="text-primaryLight font-medium">F Major:</strong> F - A - C</li>
              </ul>
            </motion.div>
          </div>
        </section>
      </main>

      <footer className="flex flex-col sm:flex-row justify-between items-center text-slate-500 text-sm py-4 border-t border-white/5 mt-8">
        <p>&copy; 2024 Melody Master. Premium Web application.</p>
        <div className="flex items-center gap-2 mt-2 sm:mt-0">
          <span className={`w-2 h-2 rounded-full ${backendStatus === 'Connected to Backend' ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]' : 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.6)]'}`}></span>
          <span>{backendStatus}</span>
        </div>
      </footer>
    </div>
  );
}

export default App;
