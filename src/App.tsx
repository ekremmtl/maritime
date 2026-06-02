import { useEffect, useState } from 'react';
import AppShell from '@/components/layout/AppShell';
import GlobeView from '@/components/globe/GlobeView';
import { useDataStore } from '@/stores/useDataStore';
import { useAlertStore } from '@/stores/useAlertStore';
import { useUIStore } from '@/stores/useUIStore';

type View = 'tactical' | 'globe';

export default function App() {
  const loadData   = useDataStore((s) => s.loadData);
  const loadAlerts = useAlertStore((s) => s.loadAlerts);
  const [view, setView] = useState<View>('tactical');

  useEffect(() => {
    loadData();
    loadAlerts();
  }, [loadData, loadAlerts]);

  const switchView = (next: View) => {
    const { closePanel, closeAlertPanel } = useUIStore.getState();
    closePanel();
    closeAlertPanel();
    setView(next);
  };

  if (view === 'globe') {
    return <GlobeView onReturnToTactical={() => switchView('tactical')} />;
  }

  return <AppShell onSwitchToGlobe={() => switchView('globe')} />;
}
