import React from 'react';

const Impressum: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white p-8">
      <div className="max-w-4xl mx-auto bg-white dark:bg-gray-800 rounded-xl shadow p-8">
        <h1 className="text-2xl font-bold mb-4">Impressum</h1>
        <div className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
          <p>Inhaber: Ole Jensen</p>
          <p>Anschrift: Seestraße 139, 25469 Halstenbek, Deutschland</p>
          <p>E-Mail Kontakt: olejensenham@gmail.com</p>
        </div>
      </div>
    </div>
  );
};

export default Impressum;
