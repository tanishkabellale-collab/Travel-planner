/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { MapPin, Calendar, Wallet, Send, Loader2, Plane, Map as MapIcon, Utensils, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { generateItinerary } from './services/gemini';

interface ItineraryDay {
  day: string;
  places: string[];
  food: string[];
  tips: string[];
}

export default function App() {
  const [destination, setDestination] = useState('');
  const [days, setDays] = useState('');
  const [budget, setBudget] = useState('');
  const [loading, setLoading] = useState(false);
  const [itinerary, setItinerary] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!destination || !days || !budget) return;

    setLoading(true);
    setError(null);
    setItinerary(null);

    try {
      const result = await generateItinerary(destination, days, budget);
      setItinerary(result || 'No itinerary generated.');
    } catch (err) {
      setError('Failed to generate itinerary. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const parseItinerary = (text: string): ItineraryDay[] => {
    const daysArr: ItineraryDay[] = [];
    const dayBlocks = text.split(/Day \d+:/g).filter(Boolean);
    const dayMatches = text.match(/Day \d+:/g) || [];

    dayBlocks.forEach((block, index) => {
      const lines = block.split('\n').map(l => l.trim()).filter(Boolean);
      const dayLabel = dayMatches[index] ? dayMatches[index].replace(':', '') : `Day ${index + 1}`;
      
      let currentSection: 'places' | 'food' | 'tips' | null = null;
      const dayObj: ItineraryDay = { day: dayLabel, places: [], food: [], tips: [] };

      lines.forEach(line => {
        if (line.toLowerCase().includes('places to visit:')) {
          currentSection = 'places';
          const content = line.split(/places to visit:/i)[1]?.trim();
          if (content && content.startsWith('-')) dayObj.places.push(content.substring(1).trim());
          else if (content) dayObj.places.push(content);
        } else if (line.toLowerCase().includes('food to try:')) {
          currentSection = 'food';
          const content = line.split(/food to try:/i)[1]?.trim();
          if (content && content.startsWith('-')) dayObj.food.push(content.substring(1).trim());
          else if (content) dayObj.food.push(content);
        } else if (line.toLowerCase().includes('tips:')) {
          currentSection = 'tips';
          const content = line.split(/tips:/i)[1]?.trim();
          if (content && content.startsWith('-')) dayObj.tips.push(content.substring(1).trim());
          else if (content) dayObj.tips.push(content);
        } else if (line.startsWith('-') && currentSection) {
          dayObj[currentSection].push(line.substring(1).trim());
        }
      });

      daysArr.push(dayObj);
    });

    return daysArr;
  };

  const parsedItinerary = itinerary ? parseItinerary(itinerary) : [];

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#1A1A1A] font-sans selection:bg-blue-100">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 p-2 rounded-lg">
              <Plane className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-bold tracking-tight">ExpertTravel</h1>
          </div>
          <p className="text-sm text-gray-500 font-medium hidden sm:block">AI-Powered Trip Planning</p>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Input Section */}
          <div className="lg:col-span-4">
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
              <h2 className="text-2xl font-bold mb-6">Plan Your Trip</h2>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-gray-400 flex items-center gap-2">
                    <MapPin className="w-3 h-3" /> Destination
                  </label>
                  <input
                    type="text"
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    placeholder="e.g. Kyoto, Japan"
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-gray-400 flex items-center gap-2">
                    <Calendar className="w-3 h-3" /> Duration (Days)
                  </label>
                  <input
                    type="number"
                    value={days}
                    onChange={(e) => setDays(e.target.value)}
                    placeholder="e.g. 5"
                    min="1"
                    max="30"
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-gray-400 flex items-center gap-2">
                    <Wallet className="w-3 h-3" /> Budget
                  </label>
                  <select
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all appearance-none"
                    required
                  >
                    <option value="">Select budget</option>
                    <option value="Budget (Backpacker)">Budget (Backpacker)</option>
                    <option value="Mid-range (Comfortable)">Mid-range (Comfortable)</option>
                    <option value="Luxury (Premium)">Luxury (Premium)</option>
                  </select>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-blue-500/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed group"
                >
                  {loading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <>
                      Generate Itinerary
                      <Send className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>

          {/* Output Section */}
          <div className="lg:col-span-8">
            <AnimatePresence mode="wait">
              {!itinerary && !loading && !error && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="h-full flex flex-col items-center justify-center text-center p-12 border-2 border-dashed border-gray-200 rounded-3xl"
                >
                  <div className="bg-gray-100 p-4 rounded-full mb-4">
                    <MapIcon className="w-8 h-8 text-gray-400" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-400">Your itinerary will appear here</h3>
                  <p className="text-gray-400 mt-2 max-w-xs">Fill in the details and let our AI expert craft the perfect trip for you.</p>
                </motion.div>
              )}

              {loading && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="h-full flex flex-col items-center justify-center p-12"
                >
                  <Loader2 className="w-12 h-12 text-blue-600 animate-spin mb-4" />
                  <p className="text-lg font-medium text-gray-600 animate-pulse">Crafting your perfect journey...</p>
                </motion.div>
              )}

              {error && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="p-6 bg-red-50 border border-red-100 text-red-600 rounded-2xl"
                >
                  {error}
                </motion.div>
              )}

              {itinerary && !loading && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-8"
                >
                  <div className="flex items-end justify-between border-b border-gray-200 pb-6">
                    <div>
                      <h2 className="text-4xl font-black tracking-tight">{destination}</h2>
                      <p className="text-gray-500 font-medium mt-1 uppercase tracking-widest text-xs">
                        {days} Days • {budget}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-12">
                    {parsedItinerary.map((day, idx) => (
                      <motion.div
                        key={idx}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.1 }}
                        className="relative pl-8 border-l-2 border-blue-100"
                      >
                        <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-blue-600 border-4 border-white shadow-sm" />
                        
                        <h3 className="text-2xl font-bold mb-6 text-blue-600">{day.day}</h3>
                        
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                          {/* Places */}
                          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                            <div className="flex items-center gap-2 mb-4 text-gray-400">
                              <MapPin className="w-4 h-4" />
                              <span className="text-xs font-bold uppercase tracking-wider">Places</span>
                            </div>
                            <ul className="space-y-3">
                              {day.places.map((place, i) => (
                                <li key={i} className="text-sm leading-relaxed font-medium">{place}</li>
                              ))}
                            </ul>
                          </div>

                          {/* Food */}
                          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                            <div className="flex items-center gap-2 mb-4 text-gray-400">
                              <Utensils className="w-4 h-4" />
                              <span className="text-xs font-bold uppercase tracking-wider">Food</span>
                            </div>
                            <ul className="space-y-3">
                              {day.food.map((item, i) => (
                                <li key={i} className="text-sm leading-relaxed font-medium">{item}</li>
                              ))}
                            </ul>
                          </div>

                          {/* Tips */}
                          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                            <div className="flex items-center gap-2 mb-4 text-gray-400">
                              <Info className="w-4 h-4" />
                              <span className="text-xs font-bold uppercase tracking-wider">Tips</span>
                            </div>
                            <ul className="space-y-3">
                              {day.tips.map((tip, i) => (
                                <li key={i} className="text-sm leading-relaxed text-gray-600 italic">{tip}</li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </main>

      <footer className="max-w-5xl mx-auto px-6 py-12 border-t border-gray-200 mt-12">
        <p className="text-center text-gray-400 text-sm">
          &copy; {new Date().getFullYear()} ExpertTravel Planner. Powered by Gemini AI.
        </p>
      </footer>
    </div>
  );
}
