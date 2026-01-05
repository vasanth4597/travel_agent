import React from 'react';
import TransportCard from './TransportCard';
import { Sparkles } from 'lucide-react';

export default function ResultsPanel({ data, onBook }) {
    if (!data || data.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center h-full text-gray-400 p-8 text-center bg-white/50 rounded-3xl border border-dashed border-gray-200 overflow-hidden">
                <img
                    src="https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?q=80&w=2021&auto=format&fit=crop"
                    alt="Travel Inspiration"
                    className="w-full h-48 object-cover rounded-2xl mb-6 shadow-sm opacity-90"
                />
                <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mb-4 text-blue-400 shadow-sm">
                    <Sparkles size={28} />
                </div>
                <h3 className="text-xl font-bold text-gray-800">Ready to Explore?</h3>
                <p className="max-w-xs mt-2 text-sm text-gray-500">Ask the assistant to find flights, trains, or cabs to see options here.</p>
            </div>
        );
    }

    return (
        <div className="h-full overflow-y-auto p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                Available Options
                <span className="text-xs font-normal px-2 py-1 bg-gray-200 rounded-full text-gray-600">{data.length} results</span>
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-4">
                {data.map((item, idx) => (
                    <TransportCard key={idx} option={item} onBook={onBook} />
                ))}
            </div>
        </div>
    );
}
