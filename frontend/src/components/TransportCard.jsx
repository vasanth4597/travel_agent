import React from 'react';
import { Plane, Train, ArrowRight } from 'lucide-react';

export default function TransportCard({ option, onBook }) {
    const isFlight = option.type === 'flight';
    const Icon = isFlight ? Plane : Train;

    return (
        <div className="bg-white p-4 rounded-xl shadow-md border border-gray-100 mb-3 flex flex-col gap-2 min-w-[280px]">
            <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                    <div className={`p-2 rounded-full ${isFlight ? 'bg-blue-100 text-blue-600' : 'bg-orange-100 text-orange-600'}`}>
                        <Icon size={18} />
                    </div>
                    <div>
                        <h3 className="font-semibold text-gray-800">{option.provider}</h3>
                        <p className="text-xs text-gray-500">{isFlight ? option.flight_number : option.train_number}</p>
                    </div>
                </div>
                <div className="text-right">
                    <p className="font-bold text-lg text-gray-900">₹{option.price}</p>
                    <p className="text-xs text-gray-500">{option.duration}</p>
                </div>
            </div>

            <div className="flex justify-between items-center text-sm text-gray-600 mt-2 bg-gray-50 p-2 rounded-lg">
                <span>{option.departure}</span>
                <ArrowRight size={14} className="text-gray-400" />
                <span>Arrival (Est)</span>
            </div>

            <button
                onClick={() => onBook(option.id)}
                className="w-full mt-2 py-2 bg-gray-900 text-white rounded-lg text-sm font-medium hover:bg-gray-800 transition-colors"
            >
                Book Now
            </button>
        </div>
    );
}
