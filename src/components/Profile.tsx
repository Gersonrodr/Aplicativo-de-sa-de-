import React, { useState } from 'react';
import { db } from '../firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { User } from 'firebase/auth';
import { Save, User as UserIcon } from 'lucide-react';

interface ProfileProps {
  user: User;
  userProfile: any;
  setUserProfile: (profile: any) => void;
}

export default function Profile({ user, userProfile, setUserProfile }: ProfileProps) {
  const [formData, setFormData] = useState({
    name: userProfile?.name || '',
    age: userProfile?.age || 0,
    weight: userProfile?.weight || 0,
    height: userProfile?.height || 0,
    goal: userProfile?.goal || 'manter'
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const profileRef = doc(db, 'users', user.uid);
      const updatedProfile = {
        ...formData,
        updatedAt: new Date().toISOString()
      };
      await updateDoc(profileRef, updatedProfile);
      setUserProfile({ ...userProfile, ...updatedProfile });
      alert('Perfil atualizado com sucesso!');
    } catch (error) {
      console.error('Error updating profile:', error);
      alert('Erro ao atualizar perfil.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <header>
        <h2 className="text-3xl font-bold">Seu Perfil</h2>
        <p className="text-neutral-400">Gerencie suas informações e objetivos.</p>
      </header>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-neutral-900 border border-white/5 p-6 rounded-3xl space-y-4">
          <div className="space-y-2">
            <label className="text-xs font-medium text-neutral-500 uppercase tracking-wider">Nome</label>
            <input 
              type="text" 
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full bg-neutral-800 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-emerald-500 transition-colors"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-medium text-neutral-500 uppercase tracking-wider">Idade</label>
              <input 
                type="number" 
                value={formData.age}
                onChange={(e) => setFormData({ ...formData, age: parseInt(e.target.value) })}
                className="w-full bg-neutral-800 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-emerald-500 transition-colors"
                required
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-medium text-neutral-500 uppercase tracking-wider">Peso (kg)</label>
              <input 
                type="number" 
                step="0.1"
                value={formData.weight}
                onChange={(e) => setFormData({ ...formData, weight: parseFloat(e.target.value) })}
                className="w-full bg-neutral-800 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-emerald-500 transition-colors"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-medium text-neutral-500 uppercase tracking-wider">Altura (cm)</label>
              <input 
                type="number" 
                value={formData.height}
                onChange={(e) => setFormData({ ...formData, height: parseInt(e.target.value) })}
                className="w-full bg-neutral-800 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-emerald-500 transition-colors"
                required
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-medium text-neutral-500 uppercase tracking-wider">Objetivo</label>
              <select 
                value={formData.goal}
                onChange={(e) => setFormData({ ...formData, goal: e.target.value })}
                className="w-full bg-neutral-800 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-emerald-500 transition-colors appearance-none"
              >
                <option value="emagrecer">Emagrecer</option>
                <option value="ganhar massa">Ganhar Massa</option>
                <option value="manter">Manter Peso</option>
              </select>
            </div>
          </div>
        </div>

        <button 
          type="submit" 
          disabled={saving}
          className="w-full bg-emerald-500 text-white font-semibold py-4 rounded-2xl flex items-center justify-center gap-2 hover:bg-emerald-600 transition-colors disabled:opacity-50"
        >
          <Save className="w-5 h-5" />
          {saving ? 'Salvando...' : 'Salvar Alterações'}
        </button>
      </form>
    </div>
  );
}
