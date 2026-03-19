import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, addDoc, query, where, orderBy, onSnapshot, deleteDoc, doc } from 'firebase/firestore';
import { User } from 'firebase/auth';
import { Utensils, Plus, Trash2, Calendar, X } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export default function Meals({ user }: { user: User }) {
  const [logs, setLogs] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    foods: '',
    calories: ''
  });

  useEffect(() => {
    const q = query(
      collection(db, 'meals'),
      where('userId', '==', user.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snap) => {
      const data = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setLogs(data);
    });

    return () => unsubscribe();
  }, [user.uid]);

  const addMeal = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addDoc(collection(db, 'meals'), {
        userId: user.uid,
        date: format(new Date(), 'yyyy-MM-dd'),
        foods: formData.foods.split(',').map(f => f.trim()),
        calories: parseInt(formData.calories),
        createdAt: new Date().toISOString()
      });
      setFormData({ foods: '', calories: '' });
      setShowForm(false);
    } catch (error) {
      console.error('Error adding meal:', error);
    }
  };

  const deleteLog = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'meals', id));
    } catch (error) {
      console.error('Error deleting log:', error);
    }
  };

  const totalToday = logs
    .filter(log => log.date === format(new Date(), 'yyyy-MM-dd'))
    .reduce((sum, log) => sum + log.calories, 0);

  return (
    <div className="space-y-8">
      <header className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold">Alimentação</h2>
          <p className="text-neutral-400">Registre suas refeições diárias.</p>
        </div>
        <button 
          onClick={() => setShowForm(true)}
          className="bg-orange-500 p-3 rounded-2xl text-white shadow-lg shadow-orange-500/20 hover:bg-orange-600 transition-colors"
        >
          <Plus className="w-6 h-6" />
        </button>
      </header>

      <div className="bg-orange-500/10 border border-orange-500/20 p-6 rounded-3xl flex justify-between items-center">
        <div className="flex items-center gap-4">
          <div className="bg-orange-500 p-3 rounded-2xl">
            <Utensils className="w-6 h-6 text-white" />
          </div>
          <div>
            <p className="text-2xl font-bold text-orange-500">{totalToday} kcal</p>
            <p className="text-neutral-400 text-xs uppercase tracking-wider">Total de hoje</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-xs text-neutral-500 uppercase tracking-wider">Meta</p>
          <p className="font-semibold">2000 kcal</p>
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
            <h3 className="text-2xl font-bold">Nova Refeição</h3>
            <form onSubmit={addMeal} className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-medium text-neutral-500 uppercase tracking-wider">Alimentos (separados por vírgula)</label>
                <input 
                  type="text" 
                  value={formData.foods}
                  onChange={(e) => setFormData({ ...formData, foods: e.target.value })}
                  placeholder="ex: Arroz, Frango, Salada"
                  className="w-full bg-neutral-800 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-orange-500 transition-colors"
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-medium text-neutral-500 uppercase tracking-wider">Calorias (kcal)</label>
                <input 
                  type="number" 
                  value={formData.calories}
                  onChange={(e) => setFormData({ ...formData, calories: e.target.value })}
                  placeholder="ex: 500"
                  className="w-full bg-neutral-800 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-orange-500 transition-colors"
                  required
                />
              </div>
              <button 
                type="submit" 
                className="w-full bg-orange-500 text-white font-semibold py-4 rounded-2xl hover:bg-orange-600 transition-colors"
              >
                Salvar Refeição
              </button>
            </form>
          </div>
        </div>
      )}

      <section className="space-y-4">
        <h3 className="text-xl font-semibold">Histórico de Refeições</h3>
        <div className="space-y-3">
          {logs.map(log => (
            <div key={log.id} className="bg-neutral-900 border border-white/5 p-5 rounded-3xl flex justify-between items-start">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <p className="font-bold text-lg">{log.calories} kcal</p>
                  <span className="text-neutral-600">·</span>
                  <p className="text-xs text-neutral-500 uppercase tracking-wider">
                    {format(new Date(log.createdAt), "HH:mm '·' dd/MM", { locale: ptBR })}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {log.foods.map((food: string, i: number) => (
                    <span key={i} className="bg-white/5 text-neutral-400 px-3 py-1 rounded-full text-xs">
                      {food}
                    </span>
                  ))}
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
