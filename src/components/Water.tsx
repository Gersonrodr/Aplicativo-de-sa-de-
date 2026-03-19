import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, addDoc, query, where, orderBy, onSnapshot, deleteDoc, doc } from 'firebase/firestore';
import { User } from 'firebase/auth';
import { Droplets, Plus, Trash2, Calendar } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export default function Water({ user }: { user: User }) {
  const [logs, setLogs] = useState<any[]>([]);
  const [amount, setAmount] = useState('0.25');

  useEffect(() => {
    const q = query(
      collection(db, 'water'),
      where('userId', '==', user.uid),
      orderBy('updatedAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snap) => {
      const data = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setLogs(data);
    });

    return () => unsubscribe();
  }, [user.uid]);

  const addWater = async (customAmount?: number) => {
    try {
      await addDoc(collection(db, 'water'), {
        userId: user.uid,
        date: format(new Date(), 'yyyy-MM-dd'),
        amount: customAmount || parseFloat(amount),
        updatedAt: new Date().toISOString()
      });
    } catch (error) {
      console.error('Error adding water:', error);
    }
  };

  const deleteLog = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'water', id));
    } catch (error) {
      console.error('Error deleting log:', error);
    }
  };

  const totalToday = logs
    .filter(log => log.date === format(new Date(), 'yyyy-MM-dd'))
    .reduce((sum, log) => sum + log.amount, 0);

  return (
    <div className="space-y-8">
      <header>
        <h2 className="text-3xl font-bold">Consumo de Água</h2>
        <p className="text-neutral-400">Mantenha-se hidratado ao longo do dia.</p>
      </header>

      <div className="bg-blue-500/10 border border-blue-500/20 p-8 rounded-3xl text-center space-y-4">
        <div className="flex justify-center">
          <div className="bg-blue-500 p-4 rounded-full shadow-lg shadow-blue-500/20">
            <Droplets className="w-10 h-10 text-white" />
          </div>
        </div>
        <div>
          <p className="text-4xl font-bold text-blue-500">{totalToday.toFixed(2)}L</p>
          <p className="text-neutral-400 text-sm">Total de hoje</p>
        </div>
        <div className="flex justify-center gap-2">
          {[0.25, 0.5, 1.0].map(val => (
            <button 
              key={val}
              onClick={() => addWater(val)}
              className="bg-blue-500 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-blue-600 transition-colors"
            >
              +{val}L
            </button>
          ))}
        </div>
      </div>

      <section className="space-y-4">
        <h3 className="text-xl font-semibold">Histórico Recente</h3>
        <div className="space-y-3">
          {logs.slice(0, 10).map(log => (
            <div key={log.id} className="bg-neutral-900 border border-white/5 p-4 rounded-2xl flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="bg-blue-500/20 p-2 rounded-lg">
                  <Droplets className="w-4 h-4 text-blue-500" />
                </div>
                <div>
                  <p className="font-medium">{log.amount.toFixed(2)}L</p>
                  <p className="text-[10px] text-neutral-500 uppercase tracking-wider">
                    {format(new Date(log.updatedAt), "HH:mm '·' dd/MM", { locale: ptBR })}
                  </p>
                </div>
              </div>
              <button onClick={() => deleteLog(log.id)} className="text-neutral-600 hover:text-red-500 transition-colors">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
