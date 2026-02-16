import React from 'react';
import DocumentManager from '@/components/documents/DocumentManager';

export default function DocumentsSection({ clientId, creditId }) {
  return <DocumentManager clientId={clientId} creditId={creditId} />;
}