import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft01Icon } from 'hugeicons-react';
import { Button } from '../components/ui/button';
import { AppLogo } from '../components/common/AppLogo';
import { BackgroundProvider } from '../components/backgrounds/BackgroundProvider';

export const NotFoundPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <BackgroundProvider preset="fullscreen">
      <div className="min-h-screen text-white flex flex-col items-center justify-center p-6 text-center relative z-10">
        <div className="mb-6">
          <AppLogo size={64} animated />
        </div>
        <h1 className="text-6xl font-extrabold text-white">404</h1>
        <h2 className="text-xl font-semibold text-zinc-300 mt-2">Page Not Found</h2>
        <p className="text-xs text-zinc-500 max-w-sm mt-1 mb-6">
          The requested ReCircle route does not exist or has been moved.
        </p>
        <Button onClick={() => navigate('/dashboard')} leftIcon={<ArrowLeft01Icon size={18} />}>
          Return to Dashboard
        </Button>
      </div>
    </BackgroundProvider>
  );
};
