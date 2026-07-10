'use client';

import { useState } from 'react';

interface CategorySelectorProps {
  stationId: string;
  selectedMainCategoryId: string | null;
  selectedSubCategoryId: string | null;
  onSelectionChange?: () => void;
}

// Kantar bağlı olmasa bile ekranda duracak 8'li çay şablonumuz
const HARDCODED_CATEGORIES = [
  { id: '1', code: 'A1', subCategories: [{ id: 'sub-1', name: 'A1 Detay' }] },
  { id: '2', code: 'A2', subCategories: [{ id: 'sub-2', name: 'A2 Detay' }] },
  { id: '3', code: 'A3', subCategories: [{ id: 'sub-3', name: 'A3 Detay' }] },
  { id: '4', code: 'A4', subCategories: [{ id: 'sub-4', name: 'A4 Detay' }] },
  { id: '5', code: 'B1', subCategories: [{ id: 'sub-5', name: 'B1 Detay' }] },
  { id: '6', code: 'B2', subCategories: [{ id: 'sub-6', name: 'B2 Detay' }] },
  { id: '7', code: 'B3', subCategories: [{ id: 'sub-7', name: 'B3 Detay' }] },
  { id: '8', code: 'B4', subCategories: [{ id: 'sub-8', name: 'B4 Detay' }] },
];

export function CategorySelector({
  stationId,
  selectedMainCategoryId,
  selectedSubCategoryId,
  onSelectionChange,
}: CategorySelectorProps) {
  const [activeMainId, setActiveMainId] = useState<string | null>('1');
  const [localSubSelected, setLocalSubSelected] = useState<string | null>(selectedSubCategoryId);

  const currentCategory = HARDCODED_CATEGORIES.find((cat) => cat.id === activeMainId);
  const subCategories = currentCategory ? currentCategory.subCategories : [];

  function handleMainSelect(id: string) {
    setActiveMainId(id);
    setLocalSubSelected(null);
  }

  function handleSubSelect(subCategoryId: string) {
    setLocalSubSelected(subCategoryId);
    onSelectionChange?.();
  }

  return (
    <div className="w-full">
      <p className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-400">1. ANA KATEGORİ</p>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {HARDCODED_CATEGORIES.map((cat) => {
          const isActive = activeMainId === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => handleMainSelect(cat.id)}
              className={`rounded-2xl border-2 px-6 py-8 text-3xl font-bold transition-all active:scale-95 ${
                isActive
                  ? 'border-teal-400 bg-teal-500/20 text-teal-300 shadow-lg shadow-teal-500/20'
                  : 'border-slate-700 bg-slate-800/60 text-slate-200 hover:border-slate-500'
              }`}
            >
              {cat.code}
            </button>
          );
        })}
      </div>

      {activeMainId && subCategories.length > 0 && (
        <div className="mt-6">
          <p className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-400">2. Alt Detay</p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {subCategories.map((sub) => {
              const isSelected = localSubSelected === sub.id;
              return (
                <button
                  key={sub.id}
                  onClick={() => handleSubSelect(sub.id)}
                  className={`rounded-2xl border-2 px-4 py-6 text-lg font-semibold transition-all active:scale-95 ${
                    isSelected
                      ? 'border-emerald-400 bg-emerald-500/20 text-emerald-300'
                      : 'border-slate-700 bg-slate-800/60 text-slate-200 hover:border-slate-500'
                  }`}
                >
                  {sub.name}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}