import React, { useState, useEffect, useRef } from 'react';
import { Wind, Brain, Heart, Dumbbell, Droplets, X, Play, Pause, RotateCcw } from 'lucide-react';

const ACTIVITIES = [
  { id: 'breathing', type: 'breathing' as const, title: 'Box Breathing', description: 'A calming technique to reduce stress', icon: <Wind size={24} />, color: 'from-blue-400 to-blue-600' },
  { id: 'bodyscan', type: 'bodyscan' as const, title: 'Body Scan', description: 'Progressive relaxation through body awareness', icon: <Brain size={24} />, color: 'from-purple-400 to-purple-600' },
  { id: 'gratitude', type: 'gratitude' as const, title: 'Gratitude Reflection', description: 'Focus on things you are thankful for', icon: <Heart size={24} />, color: 'from-pink-400 to-pink-600' },
  { id: 'movement', type: 'movement' as const, title: 'Gentle Movement', description: 'Simple stretches for relaxation', icon: <Dumbbell size={24} />, color: 'from-emerald-400 to-emerald-600' },
  { id: 'hydration', type: 'hydration' as const, title: 'Hydration Check', description: 'Track your water intake', icon: <Droplets size={24} />, color: 'from-cyan-400 to-cyan-600' },
];

function BoxBreathing({ onClose }: { onClose: () => void }) {
  const [phase, setPhase] = useState<'inhale'|'hold1'|'exhale'|'hold2'>('inhale');
  const [seconds, setSeconds] = useState(4);
  const [isActive, setIsActive] = useState(false);
  const [cycles, setCycles] = useState(0);
  const PHASES: Record<string, { label: string; next: 'inhale'|'hold1'|'exhale'|'hold2' }> = {
    inhale: { label: 'Breathe In', next: 'hold1' },
    hold1: { label: 'Hold', next: 'exhale' },
    exhale: { label: 'Breathe Out', next: 'hold2' },
    hold2: { label: 'Hold', next: 'inhale' },
  };

  useEffect(() => {
    if (!isActive) return;
    const id = setInterval(() => {
      setSeconds(p => {
        if (p <= 1) {
          setPhase(cp => { const np = PHASES[cp].next; if (np === 'inhale') setCycles(c => c+1); return np; });
          return 4;
        }
        return p - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [isActive]);

  const scale = phase === 'inhale' ? 1+(4-seconds)*0.05 : phase === 'exhale' ? 1.2-(4-seconds)*0.05 : phase === 'hold1' ? 1.2 : 1;

  return (
    <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-8 text-center relative">
      <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"><X size={20} /></button>
      <h3 className="font-semibold text-xl mb-2">Box Breathing</h3>
      <p className="text-gray-500 text-sm mb-8">{cycles} cycles completed</p>
      <div className="flex justify-center mb-8">
        <div className="w-40 h-40 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center shadow-lg transition-transform duration-1000" style={{ transform: `scale(${scale})` }}>
          <div className="text-center text-white">
            <p className="text-2xl font-bold">{seconds}</p>
            <p className="text-sm">{PHASES[phase].label}</p>
          </div>
        </div>
      </div>
      <div className="flex justify-center gap-3">
        <button onClick={() => setIsActive(!isActive)} className="px-6 py-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 flex items-center gap-2">
          {isActive ? <Pause size={18}/> : <Play size={18}/>} {isActive ? 'Pause' : 'Start'}
        </button>
        <button onClick={() => { setIsActive(false); setPhase('inhale'); setSeconds(4); setCycles(0); }} className="px-4 py-2.5 bg-gray-200 rounded-xl"><RotateCcw size={18}/></button>
      </div>
    </div>
  );
}

function BodyScan({ onClose }: { onClose: () => void }) {
  const [step, setStep] = useState(0);
  const STEPS = ['Close your eyes and take 3 deep breaths...','Focus on top of head. Release tension...','Move to forehead and face. Let jaw relax...','Notice neck and shoulders. Let them drop...','Feel arms and hands. Let them feel heavy...','Bring attention to chest. Breathe deeply...','Notice your stomach. Let it soften...','Feel lower back. Release tightness...','Move to legs. Let them feel supported...','Feel your feet grounding you. You are safe.','Take 3 deep breaths. Open your eyes. 🌸'];
  return (
    <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-8 relative">
      <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"><X size={20}/></button>
      <h3 className="font-semibold text-xl mb-2 text-center">Body Scan</h3>
      <p className="text-gray-500 text-sm text-center mb-6">Step {step+1}/{STEPS.length}</p>
      <div className="bg-white/80 rounded-xl p-6 mb-6 min-h-[100px] flex items-center justify-center">
        <p className="text-lg text-center animate-fade-in" key={step}>{STEPS[step]}</p>
      </div>
      <div className="flex justify-center gap-3">
        <button onClick={() => setStep(Math.max(0,step-1))} disabled={step===0} className="px-4 py-2 bg-gray-200 rounded-xl disabled:opacity-40">Previous</button>
        <button onClick={() => setStep(Math.min(STEPS.length-1,step+1))} disabled={step===STEPS.length-1} className="px-6 py-2 bg-purple-600 text-white rounded-xl disabled:opacity-40">Next</button>
      </div>
    </div>
  );
}

function Gratitude({ onClose }: { onClose: () => void }) {
  const [entries, setEntries] = useState(['','','']);
  return (
    <div className="bg-gradient-to-br from-pink-50 to-rose-50 rounded-2xl p-8 relative">
      <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"><X size={20}/></button>
      <h3 className="font-semibold text-xl mb-2 text-center">Gratitude</h3>
      <p className="text-gray-500 text-sm text-center mb-6">3 things you're grateful for:</p>
      <div className="space-y-3 mb-6">
        {entries.map((e,i)=>(<div key={i} className="flex items-center gap-3"><span className="text-2xl">🙏</span><input type="text" value={e} onChange={ev=>{const n=[...entries];n[i]=ev.target.value;setEntries(n)}} placeholder="I'm grateful for..." className="flex-1 px-4 py-2.5 border rounded-xl focus:ring-2 focus:ring-pink-500"/></div>))}
      </div>
      <button onClick={onClose} className="w-full py-2.5 bg-pink-600 text-white rounded-xl">Save 💕</button>
    </div>
  );
}

function Movement({ onClose }: { onClose: () => void }) {
  const S = [{n:'Neck Rolls',d:'Slowly roll head in circles',e:'🔄'},{n:'Shoulder Shrugs',d:'Lift shoulders, then release',e:'⬆️'},{n:'Arm Stretch',d:'Extend arms overhead',e:'🙆'},{n:'Seated Twist',d:'Twist torso left and right',e:'🔀'},{n:'Ankle Circles',d:'Rotate each ankle',e:'⭕'},{n:'Deep Breathing',d:'End with 5 deep breaths',e:'🌬️'}];
  return (
    <div className="bg-gradient-to-br from-emerald-50 to-green-50 rounded-2xl p-8 relative">
      <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"><X size={20}/></button>
      <h3 className="font-semibold text-xl mb-4 text-center">Gentle Movement</h3>
      <div className="space-y-3">{S.map((s,i)=>(<div key={i} className="flex items-center gap-3 bg-white/80 rounded-xl p-3"><span className="text-2xl">{s.e}</span><div><p className="font-medium">{s.n}</p><p className="text-sm text-gray-500">{s.d}</p></div></div>))}</div>
    </div>
  );
}

function Hydration({ onClose }: { onClose: () => void }) {
  const [glasses, setGlasses] = useState(0);
  return (
    <div className="bg-gradient-to-br from-cyan-50 to-blue-50 rounded-2xl p-8 text-center relative">
      <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"><X size={20}/></button>
      <h3 className="font-semibold text-xl mb-2">Hydration</h3>
      <p className="text-gray-500 text-sm mb-6">Aim for 8 glasses</p>
      <div className="flex justify-center gap-2 mb-4">{Array.from({length:8}).map((_,i)=>(<button key={i} onClick={()=>setGlasses(i+1)} className={`text-3xl transition ${i<glasses?'scale-110':'grayscale opacity-40'}`}>💧</button>))}</div>
      <p className="text-lg font-bold text-cyan-600">{glasses}/8 glasses</p>
      <div className="w-full h-3 bg-gray-200 rounded-full mt-3 overflow-hidden"><div className="h-full bg-gradient-to-r from-cyan-400 to-blue-500 rounded-full transition-all" style={{width:`${(glasses/8)*100}%`}}/></div>
    </div>
  );
}

export default function WellnessActivity() {
  const [active, setActive] = useState<string|null>(null);
  if (active === 'breathing') return <BoxBreathing onClose={()=>setActive(null)}/>;
  if (active === 'bodyscan') return <BodyScan onClose={()=>setActive(null)}/>;
  if (active === 'gratitude') return <Gratitude onClose={()=>setActive(null)}/>;
  if (active === 'movement') return <Movement onClose={()=>setActive(null)}/>;
  if (active === 'hydration') return <Hydration onClose={()=>setActive(null)}/>;

  return (
    <div>
      <h3 className="font-semibold text-lg mb-4">Wellness Activities</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {ACTIVITIES.map(a=>(
          <button key={a.id} onClick={()=>setActive(a.type)} className="bg-white rounded-2xl p-5 shadow-md hover:shadow-lg transition text-left group">
            <div className={`w-12 h-12 bg-gradient-to-br ${a.color} text-white rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>{a.icon}</div>
            <h4 className="font-semibold text-gray-900">{a.title}</h4>
            <p className="text-sm text-gray-500 mt-1">{a.description}</p>
          </button>
        ))}
      </div>
    </div>
  );
}
