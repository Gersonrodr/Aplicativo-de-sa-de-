/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { auth, signInWithGoogle, logout, db } from './firebase';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, getDoc, setDoc, onSnapshot, collection, query, where, orderBy, getDocFromServer } from 'firebase/firestore';
import { 
  Activity, 
  Utensils, 
  Droplets, 
  Moon, 
  BarChart3, 
  User as UserIcon, 
  LogOut,
  Plus,
  ChevronRight,
  TrendingUp,
  Calendar
} from 'lucide-react';
import { format, startOfDay, endOfDay, subDays, isSameDay } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { motion, AnimatePresence } from 'motion/react';

// Components
import Profile from './components/Profile';
import Meals from './components/Meals';
import Water from './components/Water';
import Exercises from './components/Exercises';
import Sleep from './components/Sleep';
import Reports from './components/Reports';

enum Tab {
  Dashboard = 'dashboard',
  Meals = 'meals',
  Water = 'water',
  Exercises = 'exercises',
  Sleep = 'sleep',
  Profile = 'profile',
  Reports = 'reports'
}

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<Tab>(Tab.Dashboard);
  const [userProfile, setUserProfile] = useState<any>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        // Fetch or create profile
        const profileRef = doc(db, 'users', currentUser.uid);
        const profileSnap = await getDoc(profileRef);
        
        if (profileSnap.exists()) {
          setUserProfile(profileSnap.data());
        } else {
          const newProfile = {
            uid: currentUser.uid,
            name: currentUser.displayName || 'Usuário',
            email: currentUser.email,
            age: 0,
            weight: 0,
            height: 0,
            goal: 'manter',
            updatedAt: new Date().toISOString()
          };
          await setDoc(profileRef, newProfile);
          setUserProfile(newProfile);
        }
      } else {
        setUserProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Test connection to Firestore
  useEffect(() => {
    async function testConnection() {
      try {
        await getDocFromServer(doc(db, 'test', 'connection'));
      } catch (error) {
        if (error instanceof Error && error.message.includes('the client is offline')) {
          console.error("Please check your Firebase configuration.");
        }
      }
    }
    testConnection();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-neutral-950 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-500"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-neutral-950 flex flex-col items-center justify-center p-4 text-white">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md w-full text-center space-y-8"
        >
          <div className="space-y-2">
            <div className="flex justify-center">
              <div className="bg-emerald-500/20 p-4 rounded-3xl">
                <Activity className="w-12 h-12 text-emerald-500" />
              </div>
            </div>
            <h1 className="text-4xl font-bold tracking-tight">Vida+</h1>
            <p className="text-neutral-400">Sua jornada para uma vida mais saudável começa aqui.</p>
          </div>
          
          <button
            onClick={signInWithGoogle}
            className="w-full bg-white text-black font-semibold py-4 px-6 rounded-2xl flex items-center justify-center gap-3 hover:bg-neutral-200 transition-colors"
          >
            <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" className="w-6 h-6" />
            Entrar com Google
          </button>
        </motion.div>
      </div>
    );
  }

  const renderContent = () => {
    switch (activeTab) {
      case Tab.Dashboard:
        return <Dashboard user={user} setActiveTab={setActiveTab} userProfile={userProfile} />;
      case Tab.Meals:
        return <Meals user={user} />;
      case Tab.Water:
        return <Water user={user} />;
      case Tab.Exercises:
        return <Exercises user={user} />;
      case Tab.Sleep:
        return <Sleep user={user} />;
      case Tab.Profile:
        return <Profile user={user} userProfile={userProfile} setUserProfile={setUserProfile} />;
      case Tab.Reports:
        return <Reports user={user} />;
      default:
        return <Dashboard user={user} setActiveTab={setActiveTab} userProfile={userProfile} />;
    }
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-white pb-24">
      <header className="p-6 flex justify-between items-center border-b border-white/5">
        <div className="flex items-center gap-2">
          <Activity className="w-6 h-6 text-emerald-500" />
          <span className="text-xl font-bold">Vida+</span>
        </div>
        <div className="flex items-center gap-4">
          <button 
            onClick={() => setActiveTab(Tab.Profile)}
            className="w-10 h-10 rounded-full bg-neutral-800 flex items-center justify-center overflow-hidden border border-white/10"
          >
            {user.photoURL ? (
              <img src={user.photoURL} alt={user.displayName || ''} referrerPolicy="no-referrer" />
            ) : (
              <UserIcon className="w-5 h-5 text-neutral-400" />
            )}
          </button>
          <button onClick={logout} className="text-neutral-400 hover:text-white transition-colors">
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </header>

      <main className="max-w-2xl mx-auto p-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.2 }}
          >
            {renderContent()}
          </motion.div>
        </AnimatePresence>
      </main>

      <nav className="fixed bottom-0 left-0 right-0 bg-neutral-900/80 backdrop-blur-xl border-t border-white/5 p-4 flex justify-around items-center z-50">
        <NavButton active={activeTab === Tab.Dashboard} onClick={() => setActiveTab(Tab.Dashboard)} icon={<Activity />} label="Início" />
        <NavButton active={activeTab === Tab.Meals} onClick={() => setActiveTab(Tab.Meals)} icon={<Utensils />} label="Comida" />
        <NavButton active={activeTab === Tab.Water} onClick={() => setActiveTab(Tab.Water)} icon={<Droplets />} label="Água" />
        <NavButton active={activeTab === Tab.Exercises} onClick={() => setActiveTab(Tab.Exercises)} icon={<TrendingUp />} label="Treino" />
        <NavButton active={activeTab === Tab.Reports} onClick={() => setActiveTab(Tab.Reports)} icon={<BarChart3 />} label="Relat." />
      </nav>
    </div>
  );
}

function NavButton({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) {
  return (
    <button 
      onClick={onClick}
      className={`flex flex-col items-center gap-1 transition-colors ${active ? 'text-emerald-500' : 'text-neutral-500'}`}
    >
      {React.isValidElement(icon) && React.cloneElement(icon as React.ReactElement<any>, { className: 'w-6 h-6' })}
      <span className="text-[10px] font-medium uppercase tracking-wider">{label}</span>
    </button>
  );
}

function Dashboard({ user, setActiveTab, userProfile }: { user: User, setActiveTab: (tab: Tab) => void, userProfile: any }) {
  const [todayData, setTodayData] = useState<any>({
    water: 0,
    calories: 0,
    exercise: 0,
    sleep: 0
  });

  useEffect(() => {
    const today = format(new Date(), 'yyyy-MM-dd');
    
    // Water
    const waterRef = collection(db, 'water');
    const waterQuery = query(waterRef, where('userId', '==', user.uid), where('date', '==', today));
    const unsubWater = onSnapshot(waterQuery, (snap) => {
      let total = 0;
      snap.forEach(doc => total += doc.data().amount);
      setTodayData((prev: any) => ({ ...prev, water: total }));
    });

    // Meals
    const mealsRef = collection(db, 'meals');
    const mealsQuery = query(mealsRef, where('userId', '==', user.uid), where('date', '==', today));
    const unsubMeals = onSnapshot(mealsQuery, (snap) => {
      let total = 0;
      snap.forEach(doc => total += doc.data().calories);
      setTodayData((prev: any) => ({ ...prev, calories: total }));
    });

    // Exercises
    const exercisesRef = collection(db, 'exercises');
    const exercisesQuery = query(exercisesRef, where('userId', '==', user.uid), where('date', '==', today));
    const unsubExercises = onSnapshot(exercisesQuery, (snap) => {
      let total = 0;
      snap.forEach(doc => total += doc.data().caloriesBurned);
      setTodayData((prev: any) => ({ ...prev, exercise: total }));
    });

    // Sleep
    const sleepRef = collection(db, 'sleep');
    const sleepQuery = query(sleepRef, where('userId', '==', user.uid), where('date', '==', today));
    const unsubSleep = onSnapshot(sleepQuery, (snap) => {
      let total = 0;
      snap.forEach(doc => total += doc.data().hours);
      setTodayData((prev: any) => ({ ...prev, sleep: total }));
    });

    return () => {
      unsubWater();
      unsubMeals();
      unsubExercises();
      unsubSleep();
    };
  }, [user.uid]);

  return (
    <div className="space-y-8">
      <header>
        <h2 className="text-3xl font-bold">Olá, {userProfile?.name?.split(' ')[0]}!</h2>
        <p className="text-neutral-400">Aqui está o seu resumo de hoje.</p>
      </header>

      <div className="grid grid-cols-2 gap-4">
        <StatCard 
          icon={<Droplets className="text-blue-500" />} 
          label="Água" 
          value={`${todayData.water.toFixed(1)}L`} 
          subValue="Meta: 2.5L"
          progress={(todayData.water / 2.5) * 100}
          onClick={() => setActiveTab(Tab.Water)}
        />
        <StatCard 
          icon={<Utensils className="text-orange-500" />} 
          label="Calorias" 
          value={`${todayData.calories}kcal`} 
          subValue="Meta: 2000"
          progress={(todayData.calories / 2000) * 100}
          onClick={() => setActiveTab(Tab.Meals)}
        />
        <StatCard 
          icon={<TrendingUp className="text-emerald-500" />} 
          label="Exercício" 
          value={`${todayData.exercise}kcal`} 
          subValue="Queimadas"
          progress={(todayData.exercise / 500) * 100}
          onClick={() => setActiveTab(Tab.Exercises)}
        />
        <StatCard 
          icon={<Moon className="text-indigo-500" />} 
          label="Sono" 
          value={`${todayData.sleep}h`} 
          subValue="Meta: 8h"
          progress={(todayData.sleep / 8) * 100}
          onClick={() => setActiveTab(Tab.Sleep)}
        />
      </div>

      <section className="space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="text-xl font-semibold">Ações Rápidas</h3>
        </div>
        <div className="grid grid-cols-1 gap-3">
          <ActionButton 
            icon={<Plus className="w-5 h-5" />} 
            label="Registrar Refeição" 
            onClick={() => setActiveTab(Tab.Meals)}
            color="bg-orange-500"
          />
          <ActionButton 
            icon={<Droplets className="w-5 h-5" />} 
            label="Adicionar 250ml de Água" 
            onClick={async () => {
              const waterRef = collection(db, 'water');
              await setDoc(doc(waterRef), {
                userId: user.uid,
                date: format(new Date(), 'yyyy-MM-dd'),
                amount: 0.25,
                updatedAt: new Date().toISOString()
              });
            }}
            color="bg-blue-500"
          />
        </div>
      </section>
    </div>
  );
}

function StatCard({ icon, label, value, subValue, progress, onClick }: { icon: React.ReactNode, label: string, value: string, subValue: string, progress: number, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className="bg-neutral-900 border border-white/5 p-5 rounded-3xl text-left space-y-4 hover:bg-neutral-800 transition-colors"
    >
      <div className="flex justify-between items-start">
        <div className="p-2 bg-white/5 rounded-xl">
          {icon}
        </div>
        <ChevronRight className="w-4 h-4 text-neutral-600" />
      </div>
      <div>
        <p className="text-xs font-medium text-neutral-500 uppercase tracking-wider">{label}</p>
        <p className="text-2xl font-bold">{value}</p>
        <p className="text-[10px] text-neutral-600 mt-1">{subValue}</p>
      </div>
      <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${Math.min(progress, 100)}%` }}
          className={`h-full ${progress >= 100 ? 'bg-emerald-500' : 'bg-neutral-500'}`}
        />
      </div>
    </button>
  );
}

function ActionButton({ icon, label, onClick, color }: { icon: React.ReactNode, label: string, onClick: () => void, color: string }) {
  return (
    <button 
      onClick={onClick}
      className="flex items-center gap-4 bg-neutral-900 border border-white/5 p-4 rounded-2xl hover:bg-neutral-800 transition-colors w-full text-left"
    >
      <div className={`${color} p-2 rounded-xl text-white`}>
        {icon}
      </div>
      <span className="font-medium">{label}</span>
      <ChevronRight className="w-4 h-4 text-neutral-600 ml-auto" />
    </button>
  );
}
