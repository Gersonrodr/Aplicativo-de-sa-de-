import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, query, where, orderBy, onSnapshot } from 'firebase/firestore';
import { User } from 'firebase/auth';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line,
  Cell
} from 'recharts';
import { format, subDays, startOfDay, eachDayOfInterval } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export default function Reports({ user }: { user: User }) {
  const [waterData, setWaterData] = useState<any[]>([]);
  const [mealData, setMealData] = useState<any[]>([]);
  const [exerciseData, setExerciseData] = useState<any[]>([]);
  const [sleepData, setSleepData] = useState<any[]>([]);

  useEffect(() => {
    const last7Days = eachDayOfInterval({
      start: subDays(new Date(), 6),
      end: new Date()
    }).map(date => format(date, 'yyyy-MM-dd'));

    const fetchData = (coll: string, setter: any) => {
      const q = query(
        collection(db, coll),
        where('userId', '==', user.uid),
        where('date', '>=', last7Days[0])
      );

      return onSnapshot(q, (snap) => {
        const grouped = last7Days.reduce((acc: any, date) => {
          acc[date] = 0;
          return acc;
        }, {});

        snap.forEach(doc => {
          const data = doc.data();
          const val = data.amount || data.calories || data.caloriesBurned || data.hours || 0;
          grouped[data.date] = (grouped[data.date] || 0) + val;
        });

        const chartData = Object.entries(grouped).map(([date, value]) => ({
          date: format(new Date(date + 'T12:00:00'), 'dd/MM'),
          value
        }));

        setter(chartData);
      });
    };

    const unsubWater = fetchData('water', setWaterData);
    const unsubMeals = fetchData('meals', setMealData);
    const unsubExercises = fetchData('exercises', setExerciseData);
    const unsubSleep = fetchData('sleep', setSleepData);

    return () => {
      unsubWater();
      unsubMeals();
      unsubExercises();
      unsubSleep();
    };
  }, [user.uid]);

  return (
    <div className="space-y-12 pb-12">
      <header>
        <h2 className="text-3xl font-bold">Relatórios Semanais</h2>
        <p className="text-neutral-400">Acompanhe sua evolução nos últimos 7 dias.</p>
      </header>

      <ChartSection 
        title="Consumo de Água (Litros)" 
        data={waterData} 
        color="#3b82f6" 
      />

      <ChartSection 
        title="Calorias Consumidas (kcal)" 
        data={mealData} 
        color="#f97316" 
      />

      <ChartSection 
        title="Calorias Queimadas (kcal)" 
        data={exerciseData} 
        color="#10b981" 
      />

      <ChartSection 
        title="Horas de Sono" 
        data={sleepData} 
        color="#6366f1" 
      />
    </div>
  );
}

function ChartSection({ title, data, color }: { title: string, data: any[], color: string }) {
  return (
    <section className="space-y-4">
      <h3 className="text-lg font-semibold text-neutral-300 px-2">{title}</h3>
      <div className="bg-neutral-900/50 border border-white/5 p-6 rounded-3xl h-[250px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
            <XAxis 
              dataKey="date" 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: '#666', fontSize: 10 }}
              dy={10}
            />
            <YAxis 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: '#666', fontSize: 10 }}
            />
            <Tooltip 
              contentStyle={{ backgroundColor: '#171717', border: '1px solid #ffffff10', borderRadius: '12px' }}
              itemStyle={{ color: '#fff' }}
              cursor={{ fill: '#ffffff05' }}
            />
            <Bar dataKey="value" fill={color} radius={[4, 4, 0, 0]}>
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={color} fillOpacity={0.8} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
