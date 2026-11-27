import { Loader2 } from 'lucide-react';

const LoadingScreen = () => {
  return (
    <div className="fixed inset-0 bg-white flex flex-col items-center justify-center z-50">
      <div className="relative">
        <div className="w-16 h-16 rounded-full bg-gradient-to-r from-primary-500 to-primary-600 flex items-center justify-center animate-bounce-in">
          <span className="text-2xl font-bold text-white font-display">F</span>
        </div>
        <Loader2 className="w-6 h-6 text-primary-500 animate-spin absolute -bottom-8 left-1/2 -translate-x-1/2" />
      </div>
      <p className="mt-12 text-secondary-400 font-medium animate-pulse">Loading FoodieGo...</p>
    </div>
  );
};

export default LoadingScreen;

