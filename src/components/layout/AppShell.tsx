import MapCanvas from "@/components/map/MapCanvas";
import AlertPanel from "@/components/sidebar/AlertPanel";
import FilterPanel from "@/components/sidebar/FilterPanel";
import VesselPanel from "@/components/sidebar/VesselPanel";
import TimelineBar from "@/components/timeline/TimelineBar";
import AppHeader from "@/components/layout/AppHeader";
import SplashScreen from "./SplashScreen";
import { useKeyboardShortcuts } from "@/hooks/useKeyboardShortcuts";
import { useAISStream } from "@/hooks/useAISStream";

interface AppShellProps {
  onSwitchToGlobe?: () => void;
}

export default function AppShell({ onSwitchToGlobe }: AppShellProps) {
  useKeyboardShortcuts();
  useAISStream();

  return (
    <div
      className="relative w-screen h-screen overflow-hidden"
      style={{ background: "var(--color-ocean-deep)" }}
    >
      <MapCanvas />
      <AppHeader view="2d" onSwitchView={onSwitchToGlobe ?? (() => {})} />
      <TimelineBar />
      <FilterPanel />
      <VesselPanel />
      <AlertPanel />
      <SplashScreen />
    </div>
  );
}
