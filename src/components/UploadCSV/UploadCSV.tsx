// UploadCSV.tsx
'use client';
import React, { ChangeEvent } from 'react';

interface UploadCSVProps {
  onFileSelect: (file: File) => void;
}

const UploadCSV: React.FC<UploadCSVProps> = ({ onFileSelect }) => {
  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onFileSelect(e.target.files[0]);
    }
  };

  return (
    <div>
      <label htmlFor="upload-csv" style={{ cursor: 'pointer' }}>
        Selecionar CSV
      </label>
      <input
        id="upload-csv"
        type="file"
        accept=".csv"
        onChange={handleChange}
        style={{ display: 'none' }}
      />
    </div>
  );
};

export default UploadCSV;
