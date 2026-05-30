import React, { useState, useEffect } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const CareLinkDashboard = () => {
  const [healthData, setHealthData] = useState({
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [
      {
        label: 'Systolic BP',
        data: [120, 122, 125, 130, 128, 135, 140],
        borderColor: 'rgb(255, 99, 132)',
        backgroundColor: 'rgba(255, 99, 132, 0.5)',
      },
      {
        label: 'Diastolic BP',
        data: [80, 81, 82, 85, 84, 88, 90],
        borderColor: 'rgb(53, 162, 235)',
        backgroundColor: 'rgba(53, 162, 235, 0.5)',
      },
    ],
  });

  return (
    <div className="p-6 max-w-7xl mx-auto bg-gray-50 min-h-screen">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800">CareLink Dashboard</h1>
        <div className="flex gap-4">
          <button className="bg-blue-600 text-white px-4 py-2 rounded-lg shadow hover:bg-blue-700 transition">
            Start Video Call
          </button>
          <button className="bg-green-600 text-white px-4 py-2 rounded-lg shadow hover:bg-green-700 transition">
            Pay Bills
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-600 mb-2">Latest BP</h3>
          <p className="text-4xl font-bold text-red-500">140/90</p>
          <p className="text-sm text-red-400 mt-2">↑ Elevated - Check medication</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-600 mb-2">Sugar Level</h3>
          <p className="text-4xl font-bold text-blue-500">110 mg/dL</p>
          <p className="text-sm text-green-500 mt-2">Normal range</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-600 mb-2">Heart Rate</h3>
          <p className="text-4xl font-bold text-purple-500">72 bpm</p>
          <p className="text-sm text-green-500 mt-2">Normal resting</p>
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 mb-8">
        <h2 className="text-xl font-bold text-gray-800 mb-4">Blood Pressure Trends (7 Days)</h2>
        <div className="h-80">
          <Line options={{ maintainAspectRatio: false }} data={healthData} />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Upcoming Care Tasks</h2>
          <ul className="space-y-4">
            <li className="flex items-center gap-3">
              <input type="checkbox" className="w-5 h-5 text-blue-600 rounded" />
              <span className="text-gray-700">Order Refill for Amlodipine 5mg</span>
            </li>
            <li className="flex items-center gap-3">
              <input type="checkbox" className="w-5 h-5 text-blue-600 rounded" />
              <span className="text-gray-700">Telemedicine Call with Dr. Sharma (4 PM)</span>
            </li>
            <li className="flex items-center gap-3">
              <input type="checkbox" className="w-5 h-5 text-blue-600 rounded" />
              <span className="text-gray-700">Pay Apollo Pharmacy Bill (₹1,250)</span>
            </li>
          </ul>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h2 className="text-xl font-bold text-gray-800 mb-4">AI Wellness Check-in</h2>
          <div className="p-4 bg-purple-50 rounded-lg border border-purple-100">
            <p className="text-purple-800 italic">"Voice analysis from yesterday's call detected mild stress levels. Would you like to schedule a 5-minute breathing exercise or call them now?"</p>
            <div className="mt-4 flex gap-3">
              <button className="px-3 py-1 bg-purple-200 text-purple-800 rounded-md text-sm hover:bg-purple-300">Schedule Breathing</button>
              <button className="px-3 py-1 bg-purple-600 text-white rounded-md text-sm hover:bg-purple-700">Call Now</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CareLinkDashboard;
