import React from 'react';
import { base44 } from '@/api/base44Client';

/**
 * Calcula el score de un lead basado en múltiples factores
 * Score: 0-100
 */
export const calculateLeadScore = (client, credits = []) => {
  let score = 0;
  
  // Factor 1: Ingreso (máx 25 puntos)
  if (client.income) {
    if (client.income >= 50000) score += 25;
    else if (client.income >= 30000) score += 20;
    else if (client.income >= 20000) score += 15;
    else if (client.income >= 10000) score += 10;
    else score += 5;
  }
  
  // Factor 2: Información completa (máx 20 puntos)
  const hasBasicInfo = client.phone && client.birth_date;
  const hasFinancialInfo = client.bank && client.rfc;
  const hasWorkInfo = client.convenio;
  
  if (hasBasicInfo) score += 7;
  if (hasFinancialInfo) score += 7;
  if (hasWorkInfo) score += 6;
  
  // Factor 3: Interacciones recientes (máx 20 puntos)
  const interactionCount = client.interaction_count || 0;
  if (interactionCount >= 5) score += 20;
  else if (interactionCount >= 3) score += 15;
  else if (interactionCount >= 1) score += 10;
  
  // Factor 4: Última interacción (máx 15 puntos)
  if (client.last_interaction_date) {
    const daysSinceInteraction = Math.floor(
      (new Date() - new Date(client.last_interaction_date)) / (1000 * 60 * 60 * 24)
    );
    if (daysSinceInteraction <= 3) score += 15;
    else if (daysSinceInteraction <= 7) score += 10;
    else if (daysSinceInteraction <= 14) score += 5;
  }
  
  // Factor 5: Historial de créditos (máx 20 puntos)
  const clientCredits = credits.filter(c => c.client_id === client.id);
  const authorizedCredits = clientCredits.filter(c => c.status === 'Autorizado');
  
  if (authorizedCredits.length >= 2) score += 20;
  else if (authorizedCredits.length === 1) score += 15;
  else if (clientCredits.length > 0) score += 10;
  
  // Penalización por Blacklist
  if (client.classification === 'Blacklist') {
    score = Math.max(0, score - 30);
  }
  
  // Bonus por VIP
  if (client.classification === 'VIP') {
    score = Math.min(100, score + 10);
  }
  
  return Math.min(100, Math.max(0, score));
};

/**
 * Determina la temperatura del lead basado en el score
 */
export const getLeadTemperature = (score) => {
  if (score >= 70) return 'Caliente';
  if (score >= 40) return 'Tibio';
  return 'Frío';
};

/**
 * Actualiza el score de un cliente
 */
export const updateClientScore = async (client, credits) => {
  const score = calculateLeadScore(client, credits);
  const temperature = getLeadTemperature(score);
  
  await base44.entities.Client.update(client.id, {
    lead_score: score,
    lead_temperature: temperature
  });
  
  return { score, temperature };
};

/**
 * Componente visual para mostrar el score
 */
export function LeadScoreDisplay({ score, temperature, size = 'md' }) {
  const sizeClasses = {
    sm: 'h-8 w-8 text-xs',
    md: 'h-12 w-12 text-sm',
    lg: 'h-16 w-16 text-lg'
  };

  const tempColors = {
    'Caliente': 'bg-red-500',
    'Tibio': 'bg-amber-500',
    'Frío': 'bg-blue-500'
  };

  const strokeDasharray = `${(score / 100) * 283} 283`;

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg className={sizeClasses[size]} viewBox="0 0 100 100">
        <circle
          cx="50"
          cy="50"
          r="45"
          fill="none"
          stroke="#e2e8f0"
          strokeWidth="8"
        />
        <circle
          cx="50"
          cy="50"
          r="45"
          fill="none"
          stroke={tempColors[temperature] ? tempColors[temperature].replace('bg-', '#').replace('500', '') : '#3b82f6'}
          strokeWidth="8"
          strokeDasharray={strokeDasharray}
          strokeLinecap="round"
          transform="rotate(-90 50 50)"
          className="transition-all duration-500"
        />
      </svg>
      <span className={`absolute inset-0 flex items-center justify-center font-bold ${
        size === 'sm' ? 'text-xs' : size === 'lg' ? 'text-base' : 'text-sm'
      }`}>
        {score}
      </span>
    </div>
  );
}