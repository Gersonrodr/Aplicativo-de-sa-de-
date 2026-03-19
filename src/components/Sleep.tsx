import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, addDoc, query, where, orderBy, onSnapshot, deleteDoc, doc } from 'firebase/firestore';
import { User } from 'firebase/auth';
import { Moon, Plus, Trash2, Calendar, X, Star } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export default function Sleep({ user }: { user: User }) {
  const [logs, setLogs] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    hours: '',
    quality: '3'
  });

  useEffect(() => {
    const q = query(
      collection(db, 'sleep'),
      where('userId', '==', user.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snap) => {
      const data = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setLogs(data);
    });

    return () => unsubscribe();
  }, [user.uid]);

  const addSleep = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addDoc(collection(db, 'sleep'), {
        userId: user.uid,
        date: format(new Date(), 'yyyy-MM-dd'),
        hours: parseFloat(formData.hours),
        quality: parseInt(formData.quality),
        createdAt: new Date().toISOString()
      });
      setFormData({ hours: '', quality: '3' });
      setShowForm(false);
    } catch (error) {
      console.error('Error adding sleep:', error);
    }
  };

  const deleteLog = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'sleep', id));
    } catch (error) {
      console.error('Error deleting log:', error);
    }
  };

  const totalToday = logs
    .filter(log => log.date === format(new Date(), 'yyyy-MM-dd'))
    .reduce((sum, log) => sum + log.hours, 0);

  return (
    <div className="space-y-8">
      <header className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold">Sono</h2>
          <p className="text-neutral-400">Acompanhe a qualidade do seu descanso.</p>
        </div>
        <button 
          onClick={() => setShowForm(true)}
          className="bg-indigo-500 p-3 rounded-2xl text-white shadow-lg shadow-indigo-500/20 hover:bg-indigo-600 transition-colors"
        >
          <Plus className="w-6 h-6" />
        </button>
      </header>

      <div className="bg-indigo-500/10 border border-indigo-500/20 p-6 rounded-3xl flex justify-between items-center">
        <div className="flex items-center gap-4">
          <div className="bg-indigo-500 p-3 rounded-2xl">
            <Moon className="w-6 h-6 text-white" />
          </div>
          <div>
            <p className="text-2xl font-bold text-indigo-500">{totalToday} h</p>
            <p className="text-neutral-400 text-xs uppercase tracking-wider">Dormidas hoje</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-xs text-neutral-500 uppercase tracking-wider">Meta</p>
          <p className="font-semibold">8 h</p>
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
            <h3 className="text-2xl font-bold">Registrar Sono</h3>
            <form onSubmit={addSleep} className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-medium text-neutral-500 uppercase tracking-wider">Horas Dormidas</label>
                <input 
                  type="number" 
                  step="0.5"
                  value={formData.hours}
                  onChange={(e) => setFormData({ ...formData, hours: e.target.value })}
                  placeholder="ex: 7.5"
                  className="w-full bg-neutral-800 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-indigo-500 transition-colors"
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-medium text-neutral-500 uppercase tracking-wider">Qualidade (1-5)</label>
                <div className="flex justify-between gap-2">
                  {[1, 2, 3, 4, 5].map(val => (
                    <button 
                      key={val}
                      type="button"
                      onClick={() => setFormData({ ...formData, quality: val.toString() })}
                      className={`flex-1 py-3 rounded-xl border transition-all flex flex-col items-center gap-1 ${
                        formData.quality === val.toString() 
                        ? 'bg-indigo-500 border-indigo-500 text-white' 
                        : 'bg-neutral-800 border-white/10 text-neutral-400 hover:border-indigo-500/50'
                      }`}
                    >
                      <Star className={`w-4 h-4 ${formData.quality === val.toString() ? 'fill-current' : ''}`} />
                      <span className="text-xs font-bold">{val}</span>
                    </button>
                  ))}
                </div>
              </div>
              <button 
                type="submit" 
                className="w-full bg-indigo-500 text-white font-semibold py-4 rounded-2xl hover:bg-indigo-600 transition-colors"
              >
                Salvar Registro
              </button>
            </form>
          </div>
        </div>
      )}

      <section className="space-y-4">
        <h3 className="text-xl font-semibold">Histórico de Sono</h3>
        <div className="space-y-3">
          {logs.map(log => (
            <div key={log.id} className="bg-neutral-900 border border-white/5 p-5 rounded-3xl flex justify-between items-start">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <p className="font-bold text-lg">{log.hours} h</p>
                  <span className="text-neutral-600">·</span>
                  <p className="text-xs text-neutral-500 uppercase tracking-wider">
                    {format(new Date(log.createdAt), "dd/MM 'às' HH:mm", { locale: ptBR })}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  {[...Array(5)].map((_, i) => (
                    <Star 
                      key={i} 
                      className={`w-3 h-3 ${i < log.quality ? 'text-indigo-500 fill-current' : 'text-neutral-700'}`} 
                    />
                  ))}
                  <span className="text-[10px] text-neutral-500 ml-2 uppercase font-bold">Qualidade: {log.quality}/5</span>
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
