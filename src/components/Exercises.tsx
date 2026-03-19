import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, addDoc, query, where, orderBy, onSnapshot, deleteDoc, doc } from 'firebase/firestore';
import { User } from 'firebase/auth';
import { TrendingUp, Plus, Trash2, Calendar, X, Clock } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export default function Exercises({ user }: { user: User }) {
  const [logs, setLogs] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    type: '',
    duration: '',
    intensity: 'moderada',
    caloriesBurned: ''
  });

  useEffect(() => {
    const q = query(
      collection(db, 'exercises'),
      where('userId', '==', user.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snap) => {
      const data = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setLogs(data);
    });

    return () => unsubscribe();
  }, [user.uid]);

  const addExercise = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addDoc(collection(db, 'exercises'), {
        userId: user.uid,
        date: format(new Date(), 'yyyy-MM-dd'),
        type: formData.type,
        duration: parseInt(formData.duration),
        intensity: formData.intensity,
        caloriesBurned: parseInt(formData.caloriesBurned),
        createdAt: new Date().toISOString()
      });
      setFormData({ type: '', duration: '', intensity: 'moderada', caloriesBurned: '' });
      setShowForm(false);
    } catch (error) {
      console.error('Error adding exercise:', error);
    }
  };

  const deleteLog = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'exercises', id));
    } catch (error) {
      console.error('Error deleting log:', error);
    }
  };

  const totalToday = logs
    .filter(log => log.date === format(new Date(), 'yyyy-MM-dd'))
    .reduce((sum, log) => sum + log.caloriesBurned, 0);

  return (
    <div className="space-y-8">
      <header className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold">Atividades Físicas</h2>
          <p className="text-neutral-400">Monitore seus treinos e queima calórica.</p>
        </div>
        <button 
          onClick={() => setShowForm(true)}
          className="bg-emerald-500 p-3 rounded-2xl text-white shadow-lg shadow-emerald-500/20 hover:bg-emerald-600 transition-colors"
        >
          <Plus className="w-6 h-6" />
        </button>
      </header>

      <div className="bg-emerald-500/10 border border-emerald-500/20 p-6 rounded-3xl flex justify-between items-center">
        <div className="flex items-center gap-4">
          <div className="bg-emerald-500 p-3 rounded-2xl">
            <TrendingUp className="w-6 h-6 text-white" />
          </div>
          <div>
            <p className="text-2xl font-bold text-emerald-500">{totalToday} kcal</p>
            <p className="text-neutral-400 text-xs uppercase tracking-wider">Queimadas hoje</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-xs text-neutral-500 uppercase tracking-wider">Meta</p>
          <p className="font-semibold">500 kcal</p>
        </div>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-neutral-900 border border-white/10 w-full max-w-md p-6 rounded-3xl space-y-6 relative">
            <button 
              onClick={() => setShowForm(false)}
              className="absolute top-4 right-4 text-neutral-500 hover:text-white"
            >
              <X className="w-6 h-6" />
            </button>
            <h3 className="text-2xl font-bold">Novo Exercício</h3>
            <form onSubmit={addExercise} className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-medium text-neutral-500 uppercase tracking-wider">Tipo de Exercício</label>
                <input 
                  type="text" 
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  placeholder="ex: Corrida, Musculação, Yoga"
                  className="w-full bg-neutral-800 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-emerald-500 transition-colors"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-medium text-neutral-500 uppercase tracking-wider">Duração (min)</label>
                  <input 
                    type="number" 
                    value={formData.duration}
                    onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                    placeholder="ex: 45"
                    className="w-full bg-neutral-800 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-emerald-500 transition-colors"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium text-neutral-500 uppercase tracking-wider">Calorias Queimadas</label>
                  <input 
                    type="number" 
                    value={formData.caloriesBurned}
                    onChange={(e) => setFormData({ ...formData, caloriesBurned: e.target.value })}
                    placeholder="ex: 300"
                    className="w-full bg-neutral-800 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-emerald-500 transition-colors"
                    required
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-medium text-neutral-500 uppercase tracking-wider">Intensidade</label>
                <select 
                  value={formData.intensity}
                  onChange={(e) => setFormData({ ...formData, intensity: e.target.value })}
                  className="w-full bg-neutral-800 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-emerald-500 transition-colors appearance-none"
                >
                  <option value="baixa">Baixa</option>
                  <option value="moderada">Moderada</option>
                  <option value="alta">Alta</option>
                </select>
              </div>
              <button 
                type="submit" 
                className="w-full bg-emerald-500 text-white font-semibold py-4 rounded-2xl hover:bg-emerald-600 transition-colors"
              >
                Salvar Exercício
              </button>
            </form>
          </div>
        </div>
      )}

      <section className="space-y-4">
        <h3 className="text-xl font-semibold">Histórico de Treinos</h3>
        <div className="space-y-3">
          {logs.map(log => (
            <div key={log.id} className="bg-neutral-900 border border-white/5 p-5 rounded-3xl flex justify-between items-start">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <p className="font-bold text-lg">{log.type}</p>
                  <span className="text-neutral-600">·</span>
                  <p className="text-xs text-neutral-500 uppercase tracking-wider">
                    {format(new Date(log.createdAt), "dd/MM 'às' HH:mm", { locale: ptBR })}
                  </p>
                </div>
                <div className="flex items-center gap-4 text-sm text-neutral-400">
                  <div className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    <span>{log.duration} min</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <TrendingUp className="w-4 h-4" />
                    <span>{log.caloriesBurned} kcal</span>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] uppercase font-bold ${
                    log.intensity === 'alta' ? 'bg-red-500/20 text-red-500' : 
                    log.intensity === 'moderada' ? 'bg-orange-500/20 text-orange-500' : 
                    'bg-blue-500/20 text-blue-500'
                  }`}>
                    {log.intensity}
                  </span>
                </div>
              </div>
              <button onClick={() => deleteLog(log.id)} className="text-neutral-600 hover:text-red-500 transition-colors p-2">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
